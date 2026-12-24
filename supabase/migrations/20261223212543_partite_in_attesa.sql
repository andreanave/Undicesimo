-- V30, dopo partecipazione_voto. Le urne restano separate per gruppo e gara.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
lock table spogliatoio.club in share row exclusive mode;
do $migrazione$
declare
 funzione regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
 blocco regprocedure:='spogliatoio.proteggi_schede()'::regprocedure;
 corpo text:=pg_get_functiondef(funzione);
begin
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from 'a1d834079336afd7fd368d25993f6a30'
    or (select md5(prosrc) from pg_proc where oid=blocco) is distinct from 'da73f1f7335f7a818cbb7192ca40bf8f'
 then raise exception 'Versione inattesa. Controllare fine_gara e proteggi_schede.'; end if;

 corpo:=replace(corpo,$a$ elenco:=(g->'a')||(g->'b');$a$,$b$ elenco:=(g->'a')||(g->'b');
 if operazione='stato' and master and payload @> '{"profile":true}' then
  return jsonb_build_object('player',io);
 end if;
 if operazione in ('dubbi','decidi') then
  if not master or auth.uid() is distinct from c.owner_uid or g#>>'{poll,phase}' is distinct from 'closed'
     or g->>'awardRule' is distinct from 'majority-sum'
  then raise exception 'Revisione non disponibile'; end if;
  select * into strict urna from spogliatoio.urne u where u.club_id=gid and u.gara=fine_gara.gara;
  if urna.fase<>'closed' or urna.squadre<>squadre then raise exception 'Riapri il riepilogo'; end if;
  if operazione='dubbi' then return urna.sospesi; end if;
  if (payload->>'revision')::bigint is distinct from c.revision or urna.sospesi='{}'
     or jsonb_typeof(payload->'decisions') is distinct from 'object'
  then raise exception 'Riapri il riepilogo'; end if;
  premi:=g#>'{poll,awards}';
  for voce,valore in select key,value from jsonb_each(urna.sospesi) loop
   scelta:=payload->'decisions'->>voce;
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
  update spogliatoio.urne u set sospesi='{}' where u.club_id=gid and u.gara=fine_gara.gara;
  update spogliatoio.club set revision=revision+1,
    data=jsonb_set(data,array['matches',gara],jsonb_set(g,'{poll,awards}',premi)) where id=gid;
  return 'true';
 end if;
$b$);
 corpo:=replace(corpo,$a$  update spogliatoio.urne u set fase='closed'$a$,$b$  -- Delle voci irrisolte conservare solo gli ID in testa. Nessun conteggio o votante.
  update spogliatoio.urne u set sospesi=coalesce((
    select jsonb_object_agg(t.key,(
      select jsonb_agg(x.key order by x.key) from jsonb_each_text(t.value) x
      where x.value::int=(select max(y.value::int) from jsonb_each_text(t.value) y)
    )) from jsonb_each(urna.conteggi) t where not (premi ? t.key)
  ),'{}'::jsonb) where u.club_id=gid and u.gara=fine_gara.gara;
  update spogliatoio.urne u set fase='closed'$b$);
 corpo:=replace(corpo,$a$select case when count(*)=1 then min(key) end into vincitore$a$,$b$select case when count(*)=1 and 2*max(value::int)>(select sum(t.value::int) from jsonb_each_text(valore) t) then min(key) end into vincitore$b$);
 corpo:=replace(corpo,$a$g:=g||jsonb_build_object('poll',jsonb_build_object('phase','closed'$a$,$b$g:=g||jsonb_build_object('awardRule','majority-sum','spotlight',premi,'poll',jsonb_build_object('phase','closed'$b$);
 corpo:=replace(corpo,$a$or gara is distinct from c.data->>'active'$a$,$b$or (gara is distinct from c.data->>'active' and not (g ? 'awaitingVotes'))$b$);
 corpo:=replace(corpo,$a$if not master and not coalesce(elenco ? io,false) then raise$a$,$b$if operazione is distinct from 'stato' and not master and not coalesce(elenco ? io,false) then raise$b$);
 corpo:=replace(corpo,$a$if operazione='stato' then
  return jsonb_build_object('phase',case when aperto$a$,$b$if operazione='stato' then
  if not master and not coalesce(elenco ? io,false) then
   return jsonb_build_object('phase',case when aperto then 'open' else 'waiting' end,
    'ended',now()>=inizio+interval '1 hour');
  end if;
  return jsonb_build_object('ended',now()>=inizio+interval '1 hour','phase',case when aperto$b$);
 corpo:=replace(corpo,$a$g:=g||jsonb_build_object('done',true$a$,$b$g:=(g-'awaitingVotes')||jsonb_build_object('done',true$b$);
 corpo:=replace(corpo,$a$ if inviate>0 then
  for voce,valore$a$,$b$ if inviate=0 then g:=g||jsonb_build_object('resultsAt',now()); end if;
 if inviate>0 then
  for voce,valore$b$);
 execute corpo;
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from 'b40ea351d274a896d09a30e892ea5d42'
 then raise exception 'Modifica di fine_gara non riuscita.'; end if;
end;
$migrazione$;
alter table spogliatoio.urne add column sospesi jsonb not null default '{}'::jsonb;

create or replace function spogliatoio.proteggi_schede() returns trigger
language plpgsql set search_path='' as $$
declare
 k text:=old.data->>'active';
 prossimo text:=new.data->>'active';
 g jsonb:=old.data->'matches'->k;
 futura jsonb:=new.data->'matches'->prossimo;
 gara record;
begin
 -- Il controllo si applica anche ai vecchi client che provano a confermare i bonus.
 if exists(select from spogliatoio.urne u where u.club_id=old.id and u.sospesi<>'{}' and old.data->'matches'->u.gara ? 'done' and
   (old.data->'matches'->u.gara->'poll' is distinct from new.data->'matches'->u.gara->'poll'
    or old.data->'matches'->u.gara->'awardRule' is distinct from new.data->'matches'->u.gara->'awardRule'))
 then raise exception 'Decidi prima i premi in sospeso'; end if;
 -- Il marcatore è impostato solo qui. Il client non può inventare gare in sospeso.
 if exists(select from jsonb_each(new.data->'matches') m
   where m.value ? 'awaitingVotes' and (old.data->'matches'->m.key->'awaitingVotes') is distinct from m.value->'awaitingVotes')
 then raise exception 'Stato della gara riservato al server'; end if;

 -- Conservare formazioni, presenze e partecipanti anche quando cambia la gara attiva.
 for gara in select key,value from jsonb_each(old.data->'matches') m
   where not (m.value ? 'done') and (m.value ? 'awaitingVotes' or exists(
    select 1 from spogliatoio.urne u where u.club_id=old.id and u.gara=m.key and u.fase='open'))
 loop
  if gara.value ? 'awaitingVotes' and new.data->'matches'->gara.key @> '{"done":true}'
    and not exists(select from spogliatoio.urne u where u.club_id=old.id and u.gara=gara.key and u.fase='open')
    and ((new.data->'matches'->gara.key) - array['done','scoring','stats','outcome','score','surveyEnabled','poll','awardRule','spotlight','resultsAt']) =
        (gara.value-'awaitingVotes')
  then continue; end if;
  if new.data->'matches'->gara.key is distinct from gara.value
    or new.responses->gara.key is distinct from old.responses->gara.key
    or exists(select from jsonb_array_elements_text((gara.value->'a')||(gara.value->'b')) p(id)
              where not coalesce(new.data->'players' ? id,false))
  then raise exception 'Votazioni in corso. Formazioni e presenze bloccate.'; end if;
 end loop;

 if prossimo is distinct from k and g is not null and not (g ? 'done') then
  if auth.uid() is distinct from old.owner_uid or old.owner_uid is null
    or (public.fine_gara(old.id,k,'stato')->>'ended') is distinct from 'true'
    or new.data->'matches'->k is distinct from g or new.responses->k is distinct from old.responses->k
    or ((new.data->'matches')-prossimo) is distinct from old.data->'matches'
    or (new.data->'players') is distinct from (old.data->'players')
    or prossimo is null or futura is null or old.data->'matches' ? prossimo
    or futura ?| array['done','poll','official','stats','score','awaitingVotes']
    or (futura @> '{"a":[],"b":[]}') is not true or futura->'a'<>'[]' or futura->'b'<>'[]'
    or new.responses ? prossimo or (futura->>'date')::date <= (g->>'date')::date
    or (futura->>'date') is null
  then raise exception 'Votazioni in corso. Verifica la nuova convocazione e la data.'; end if;
  new.data:=jsonb_set(new.data,array['matches',k,'awaitingVotes'],'true');
 end if;
 -- Solo la decisione definitiva sui bonus rende disponibile il riepilogo.
 for gara in select key,value from jsonb_each(old.data->'matches') m
   where m.value->>'awardRule'='majority-sum' and m.value#>>'{poll,phase}'='closed'
     and new.data#>>array['matches',m.key,'poll','phase'] in ('applied','skipped')
 loop
  new.data:=jsonb_set(new.data,array['matches',gara.key,'resultsAt'],to_jsonb(now()));
 end loop;
 return new;
end;
$$;
commit;
