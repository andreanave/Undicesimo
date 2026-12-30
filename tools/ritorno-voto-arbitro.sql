-- Solo a designazioni concluse. Non cancellare schede o designazioni per tornare indietro.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
lock table spogliatoio.club in share row exclusive mode;
do $guard$
begin
 if exists(select from spogliatoio.arbitri_voto) then raise exception 'Arbitri ancora designati'; end if;
 if (select md5(prosrc) from pg_proc where oid='public.fine_gara(integer,text,text,jsonb)'::regprocedure)
 is distinct from '90fa0cf92debc000cf99feb7fddb3bf9' then raise exception 'Versione inattesa'; end if;
end $guard$;
CREATE OR REPLACE FUNCTION public.fine_gara(gid integer, gara text, operazione text DEFAULT 'stato'::text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 c spogliatoio.club%rowtype;
 urna spogliatoio.urne%rowtype;
 sessione jsonb;
 master boolean;
 io text;
 g jsonb;
 squadre jsonb;
 elenco jsonb;
 abilitati jsonb;
 inizio timestamptz;
 aperto boolean;
 inviate int;
 voce text;
 valore jsonb;
 scelta text;
 num int;
 premi jsonb:='{}';
 vincitore text;
 referto jsonb:=payload->'report';
 righe jsonb:=referto->'stats';
 lato text;
 gol int;
 punteggio jsonb:='[]';
 esito int;
begin
 if operazione='stato' then
  select * into strict c from spogliatoio.club where id=gid;
 else
  select * into strict c from spogliatoio.club where id=gid for update;
 end if;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 if auth.uid() is null or sessione->>'gate' is not null or (sessione->>'club')::int is distinct from gid
 then raise exception 'Accesso non attivo'; end if;
 master:=coalesce((sessione->>'admin')::boolean,false);
 io:=sessione->>'me';
 if master then
  select c.members->>b.player_uid::text into io from spogliatoio.master_in_campo b
    where b.club_id=gid and b.owner_uid=auth.uid() and b.owner_uid=c.owner_uid;
 end if;
 g:=c.data->'matches'->gara;
 squadre:=jsonb_build_object('a',g->'a','b',g->'b');
 elenco:=(g->'a')||(g->'b');
 if operazione='stato' and master and payload @> '{"profile":true}' then
  return jsonb_build_object('player',io);
 end if;
 if operazione in ('dubbi','decidi') then
  if not master or auth.uid() is distinct from c.owner_uid or g#>>'{poll,phase}' is distinct from 'closed'
     or g->>'awardRule' is distinct from 'majority-sum'
  then raise exception 'Revisione non disponibile'; end if;
  select * into strict urna from spogliatoio.urne u where u.club_id=gid and u.gara=fine_gara.gara;
  if urna.fase<>'closed' or urna.squadre<>squadre then raise exception 'Riapri il riepilogo'; end if;
  if operazione='dubbi' then
   if payload @> '{"totals":true}' then
    return jsonb_build_object('leaders',urna.sospesi,'totals',urna.totali_premi);
   end if;
   return urna.sospesi;
  end if;
  if (payload->>'revision')::bigint is distinct from c.revision or urna.sospesi='{}'
     or jsonb_typeof(payload->'decisions') is distinct from 'object'
  then raise exception 'Riapri il riepilogo'; end if;
  premi:=g#>'{poll,awards}';
  for voce,valore in select key,value from jsonb_each(urna.sospesi) loop
   scelta:=payload->'decisions'->>voce;
   if g->>'pointsRule'='shared-31' and scelta<>'' then
    if coalesce((urna.totali_premi#>>array[voce,'votes'])::int,0)<2
    then raise exception 'Premio non assegnabile'; end if;
    if jsonb_typeof((payload->'decisions'->voce))='array' then
     if jsonb_array_length((payload->'decisions'->voce))<>2
        or jsonb_typeof((payload->'decisions'->voce)->0)<>'string' or jsonb_typeof((payload->'decisions'->voce)->1)<>'string'
        or (payload->'decisions'->voce)->0=(payload->'decisions'->voce)->1 or not (valore @> (payload->'decisions'->voce))
     then raise exception 'Premio condiviso non assegnabile'; end if;
     premi:=premi||jsonb_build_object(voce,(payload->'decisions'->voce));
     continue;
    elsif scelta=':pair' and jsonb_array_length(valore)=2 then
     premi:=premi||jsonb_build_object(voce,valore);
     continue;
    end if;
   end if;
   if jsonb_typeof(payload->'decisions'->voce) is distinct from 'string'
      or (scelta<>'' and not (valore ? scelta))
   then raise exception 'Seleziona un candidato valido o nessun premio'; end if;
   if scelta<>'' then premi:=premi||jsonb_build_object(voce,scelta); end if;
  end loop;
  if (select count(*) from jsonb_object_keys(payload->'decisions'))<>(select count(*) from jsonb_object_keys(urna.sospesi))
  then raise exception 'Controlla le voci'; end if;
  -- Un solo segno per categoria salvo due maggioranze. Se entrambi
  -- i premi sono discrezionali, la scelta della coccarda spetta al master.
  for voce in select unnest(array['mvp','attack','defence','playmaker','keeper']) loop
   if g->'spotlight' ?| array[voce||'-a',voce||'-b'] then continue; end if;
   if premi ? (voce||'-a') and premi ? (voce||'-b') then
    scelta:=payload#>>array['featured',voce];
    if scelta is null or scelta not in ('a','b') then raise exception 'Scegli una coccarda'; end if;
   elsif premi ? (voce||'-a') then scelta:='a';
   elsif premi ? (voce||'-b') then scelta:='b';
   else continue; end if;
   g:=jsonb_set(g,array['spotlight',voce||'-'||scelta],premi->(voce||'-'||scelta));
  end loop;
  update spogliatoio.urne u set sospesi='{}',totali_premi='{}' where u.club_id=gid and u.gara=fine_gara.gara;
  update spogliatoio.club set revision=revision+1,
    data=jsonb_set(data,array['matches',gara],jsonb_set(g,'{poll,awards}',premi)) where id=gid;
  return 'true';
 end if;

 if g is null or g ?| array['done','poll'] or (gara is distinct from c.data->>'active' and not (g ? 'awaitingVotes'))
   or not (g @> '{"official":true}') or jsonb_array_length(g->'a') is distinct from 5
   or jsonb_array_length(g->'b') is distinct from 5
   or (select count(distinct id) from jsonb_array_elements_text(elenco) p(id)
       where c.data->'players' ? id and c.responses->gara->>id='yes')<>10
   or (select count(*) from jsonb_each_text(c.responses->gara) where value='yes')<>10
 then
  if operazione='stato' then return '{"phase":"inactive"}'; end if;
  raise exception 'Verifica le squadre ufficiali e le presenze';
 end if;
 if operazione is distinct from 'stato' and not master and not coalesce(elenco ? io,false) then raise exception 'Solo per i partecipanti'; end if;

 select coalesce(jsonb_agg(distinct m.pid),'[]') into abilitati
 from jsonb_each_text(c.members) m(uid,pid)
 join auth.users u on u.id::text=m.uid
 join spogliatoio.activation a on a.uid=u.id
 where elenco ? m.pid and u.id<>c.owner_uid and u.deleted_at is null
 and coalesce(u.encrypted_password,'')<>'' and (u.banned_until is null or u.banned_until<=now())
 and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex');
 if not coalesce(abilitati ? io,false) then io:=null; end if;
 select * into urna from spogliatoio.urne u where u.club_id=gid and u.gara=fine_gara.gara;
 if found and (urna.fase<>'open' or urna.squadre<>squadre) then raise exception 'Verifica le formazioni'; end if;
 select count(*) into inviate from jsonb_object_keys(urna.votanti);
 inizio:=((g->>'date')::date + (g->>'time')::time) at time zone 'Europe/Rome';
 aperto:=coalesce(now()>=inizio+interval '1 hour',false) and (jsonb_array_length(abilitati)>=5 or inviate>0);
 if operazione='stato' then
  if not master and not coalesce(elenco ? io,false) then
   return jsonb_build_object('phase',case when aperto then 'open' else 'waiting' end,
    'ended',now()>=inizio+interval '1 hour');
  end if;
  return jsonb_build_object('ended',now()>=inizio+interval '1 hour','phase',case when aperto then 'open' else 'waiting' end,
    'opens',inizio+interval '1 hour','player',io,'voted',coalesce(urna.votanti ? io,false))
   ||case when master then jsonb_build_object('active',jsonb_array_length(abilitati),'submitted',inviate) else '{}'::jsonb end
   ||case when master and aperto and inviate>=5 then (
     -- Solo conteggi aggregati. Ogni avversario può recuperare al massimo
     -- un voto per scheda mancante, salvo il proprio autovoto.
     with candidati as (
      select categoria||'-'||colore campo, pid,
       coalesce((urna.conteggi#>>array[categoria||'-'||colore,pid])::int,0) punti,
       10-inviate-(case when urna.votanti ? pid then 0 else 1 end) margine
      from unnest(array['mvp','defence','attack','playmaker','keeper']) categoria,
       unnest(array['a','b']) colore, lateral jsonb_array_elements_text(g->colore) as giocatore(pid)
     ), graduatoria as (
      select *,max(punti) over(partition by campo) primo from candidati
     ), esiti as (
      select campo, max(primo)>=2 and count(*) filter(where punti=primo)=1 and
        bool_and(punti=primo or punti+margine<primo) stabile,
        max(primo)>0 and count(*) filter(where punti=primo)>1 pari
      from graduatoria group by campo
     )
     select jsonb_build_object('stable',count(*) filter(where stabile),'ties',count(*) filter(where pari)) from esiti
   ) else '{}'::jsonb end
   ||case when master and aperto then (
     select jsonb_build_object(
       'pending',coalesce(jsonb_agg(p.id order by p.pos) filter(where abilitati ? p.id),'[]'::jsonb),
       'inactive',coalesce(jsonb_agg(p.id order by p.pos) filter(where not (abilitati ? p.id)),'[]'::jsonb))
     from jsonb_array_elements_text(elenco) with ordinality p(id,pos)
     where not (coalesce(urna.votanti,'{}'::jsonb) ? p.id)
   ) else '{}'::jsonb end;
 end if;
 if payload->'teams' is distinct from squadre or payload->>'date' is distinct from g->>'date'
   or payload->>'time' is distinct from g->>'time' then raise exception 'Partita cambiata. Riapri la scheda.'; end if;
 if operazione='vota' then
  if not aperto or io is null or urna.votanti ? io then raise exception 'Scheda già inviata o voto non disponibile'; end if;
  if jsonb_typeof(payload->'choices') is distinct from 'object' then raise exception 'Scheda non valida'; end if;
  if urna.gara is null then
   insert into spogliatoio.urne(club_id,gara,squadre,fase) values(gid,gara,squadre,'open') returning * into urna;
  end if;
  for voce,valore in select key,value from jsonb_each(payload->'choices') loop
   if voce !~ '^(mvp|defence|attack|playmaker|keeper)-(a|b)$' or jsonb_typeof(valore)<>'string'
   then raise exception 'Voce non valida'; end if;
   scelta:=valore#>>'{}';
   if scelta='' then continue; end if;
   if scelta=io or not (g->right(voce,1) ? scelta) then raise exception 'Scelta non valida'; end if;
   num:=coalesce((urna.conteggi #>> array[voce,scelta])::int,0);
   urna.conteggi:=urna.conteggi||jsonb_build_object(voce,
      coalesce(urna.conteggi->voce,'{}')||jsonb_build_object(scelta,num+1));
  end loop;
  if num is null then raise exception 'Scegli almeno un giocatore'; end if;
  update spogliatoio.urne u set conteggi=urna.conteggi,votanti=urna.votanti||jsonb_build_object(io,true)
    where u.club_id=gid and u.gara=fine_gara.gara;
  return 'true';
 end if;
 if not master or operazione is distinct from 'chiudi' then raise exception 'Riservato al master'; end if;
 if (payload->>'revision')::bigint is distinct from c.revision or (payload->>'submitted')::int is distinct from inviate
 then raise exception 'Dati o voti cambiati. Riapri il riepilogo.'; end if;
 -- Accetta solo esito o conteggi. Ricostruisce punti, punteggio e premi sul server.
 if righe='null'::jsonb then
  if (referto->>'outcome') is null or referto->>'outcome' not in ('-1','0','1') then raise exception 'Esito non valido'; end if;
  esito:=(referto->>'outcome')::int;
  punteggio:=null;
 else
  if jsonb_typeof(righe) is distinct from 'object' or (select count(*) from jsonb_object_keys(righe))<>10
    or exists(select 1 from jsonb_array_elements_text(elenco) p(id)
       where (righe->id)::text is null or (righe->id)::text !~ '^\[[0-9]{1,2}, [0-9]{1,2}, 0, 0\]$')
  then raise exception 'Tabellino non valido'; end if;
  foreach lato in array array['a','b'] loop
   select sum((righe->id->>0)::int) into gol from jsonb_array_elements_text(g->lato) p(id);
   if (select sum((righe->id->>1)::int) from jsonb_array_elements_text(g->lato) p(id))>gol
    or exists(select 1 from jsonb_array_elements_text(g->lato) p(id)
              where (righe->id->>0)::int+(righe->id->>1)::int>gol)
   then raise exception 'Controlla gli assist'; end if;
   punteggio:=punteggio||to_jsonb(gol);
  end loop;
  esito:=sign((punteggio->>0)::int-(punteggio->>1)::int);
 end if;
 g:=(g-'awaitingVotes')||jsonb_build_object('done',true,'scoring',6,'pointsRule','shared-31','outcome',esito,'score',punteggio,'stats',righe,'surveyEnabled',inviate>0);
 if inviate=0 then g:=g||jsonb_build_object('resultsAt',now()); end if;
 if inviate>0 then
  -- Con meno di cinque schede si può chiudere solo senza premi di voto.
  if inviate<5 then urna.conteggi:='{}'; end if;
  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop
   select case when count(*)=1 and max(value::int)>=2 and 2*max(value::int)>(select sum(t.value::int) from jsonb_each_text(valore) t) then min(key) end into vincitore
    from jsonb_each_text(valore) where value::int=(select max(value::int) from jsonb_each_text(valore));
   if vincitore is not null then premi:=premi||jsonb_build_object(voce,vincitore); end if;
  end loop;
  -- Solo per i premi sospesi, conservare primo punteggio e totale valido.
  update spogliatoio.urne u set totali_premi=coalesce((
    select jsonb_object_agg(t.key,(
      select jsonb_build_object('votes',max(x.value::int),'valid',sum(x.value::int))
      from jsonb_each_text(t.value) x
    )) from jsonb_each(urna.conteggi) t where not (premi ? t.key)
  ),'{}'::jsonb), sospesi=coalesce((
    select jsonb_object_agg(t.key,(
      select jsonb_agg(x.key order by x.key) from jsonb_each_text(t.value) x
      where x.value::int=(select max(y.value::int) from jsonb_each_text(t.value) y)
    )) from jsonb_each(urna.conteggi) t where not (premi ? t.key)
  ),'{}'::jsonb) where u.club_id=gid and u.gara=fine_gara.gara;
  update spogliatoio.urne u set fase='closed',conteggi='{}',votanti='{}' where u.club_id=gid and u.gara=fine_gara.gara;
  g:=g||jsonb_build_object('awardRule','majority-sum','spotlight',premi,'poll',jsonb_build_object('phase','closed','awards',premi));
 end if;
 update spogliatoio.club set revision=revision+1,data=jsonb_set(data,array['matches',gara],g) where id=gid;
 return 'true';
end;
$function$;
drop table spogliatoio.arbitri_voto;
commit;
