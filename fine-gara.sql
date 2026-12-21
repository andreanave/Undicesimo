-- V27. Eseguire dopo gruppi.sql e inviti.sql con il proprietario delle funzioni.
begin;
set local lock_timeout='4s';
create table spogliatoio.master_in_campo (
 club_id integer primary key references spogliatoio.club(id),
 owner_uid uuid not null references auth.users(id),
 player_uid uuid not null references auth.users(id),
 check (owner_uid<>player_uid)
);
alter table spogliatoio.master_in_campo enable row level security;
revoke all on spogliatoio.master_in_campo from public,anon,authenticated;

-- Dal primo voto il referto è legato ai dieci presenti. Protegge anche dai vecchi client.
create function spogliatoio.proteggi_schede() returns trigger
language plpgsql set search_path='' as $$
declare
 k text:=old.data->>'active';
 g jsonb:=old.data->'matches'->k;
begin
 if g is not null and not (g ? 'done') and exists (
    select 1 from spogliatoio.urne where club_id=old.id and gara=k and fase='open')
 then
  if new.data->>'active' is distinct from k or new.data->'matches'->k is distinct from g
    or new.responses->k is distinct from old.responses->k
    or exists(select 1 from jsonb_array_elements_text((g->'a')||(g->'b')) p(id)
              where not coalesce(new.data->'players' ? id,false))
  then raise exception 'Votazioni in corso. Chiudi la partita prima di modificare la convocazione.'; end if;
 end if;
 return new;
end;
$$;
revoke all on function spogliatoio.proteggi_schede() from public,anon,authenticated;
create trigger proteggi_schede before update of data,responses on spogliatoio.club
for each row execute function spogliatoio.proteggi_schede();

create function public.fine_gara(gid int, gara text, operazione text default 'stato', payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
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
 if g is null or g ?| array['done','poll'] or gara is distinct from c.data->>'active'
   or not (g @> '{"official":true}') or jsonb_array_length(g->'a') is distinct from 5
   or jsonb_array_length(g->'b') is distinct from 5
   or (select count(distinct id) from jsonb_array_elements_text(elenco) p(id)
       where c.data->'players' ? id and c.responses->gara->>id='yes')<>10
   or (select count(*) from jsonb_each_text(c.responses->gara) where value='yes')<>10
 then
  if operazione='stato' then return '{"phase":"inactive"}'; end if;
  raise exception 'Verifica le squadre ufficiali e le presenze';
 end if;
 if not master and not coalesce(elenco ? io,false) then raise exception 'Solo per i partecipanti'; end if;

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
  return jsonb_build_object('phase',case when aperto then 'open' else 'waiting' end,
    'opens',inizio+interval '1 hour','player',io,'voted',coalesce(urna.votanti ? io,false))
   ||case when master then jsonb_build_object('active',jsonb_array_length(abilitati),'submitted',inviate) else '{}'::jsonb end;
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
 g:=g||jsonb_build_object('done',true,'scoring',6,'outcome',esito,'score',punteggio,'stats',righe,'surveyEnabled',inviate>0);
 if inviate>0 then
  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop
   select case when count(*)=1 then min(key) end into vincitore
    from jsonb_each_text(valore) where value::int=(select max(value::int) from jsonb_each_text(valore));
   if vincitore is not null then premi:=premi||jsonb_build_object(voce,vincitore); end if;
  end loop;
  update spogliatoio.urne u set fase='closed',conteggi='{}',votanti='{}' where u.club_id=gid and u.gara=fine_gara.gara;
  g:=g||jsonb_build_object('poll',jsonb_build_object('phase','closed','awards',premi));
 end if;
 update spogliatoio.club set revision=revision+1,data=jsonb_set(data,array['matches',gara],g) where id=gid;
 return 'true';
end;
$$;
revoke all on function public.fine_gara(int,text,text,jsonb) from public,anon;
grant execute on function public.fine_gara(int,text,text,jsonb) to authenticated;
commit;
