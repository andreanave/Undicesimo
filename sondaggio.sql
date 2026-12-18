-- Sondaggio facoltativo per nuovi referti 5 contro 5. Eseguire come proprietario.
-- Aggiunge un'urna privata e una funzione. Nessuna riscrittura del gruppo.
begin;
set local lock_timeout='4s';
do $verifica$
begin
 if not exists (select 1 from pg_proc where oid='public.calcetto(text,jsonb)'::regprocedure
    and md5(replace(prosrc,chr(13),''))='88ae6252c9a80089c36d1acf6a79fc5d')
    or not exists (select 1 from spogliatoio.club where id=1 and owner_uid is not null and team_rules is not null)
    or has_schema_privilege('authenticated','spogliatoio','usage')
    or has_schema_privilege('anon','spogliatoio','usage')
 then raise exception 'Verificare il gruppo, la versione e i permessi prima di installare.'; end if;
 -- Si può aggiornare la prima bozza solo se non è mai stato aperto un voto.
 if to_regclass('spogliatoio.urne') is not null or to_regprocedure('public.sondaggio(text,text,jsonb)') is not null then
  if not exists (select 1 from pg_proc where oid=to_regprocedure('public.sondaggio(text,text,jsonb)')
    and proowner=current_user::regrole and md5(replace(prosrc,chr(13),'')) in ('a5d8b124f2037d9fb23bcd293e31158b','e745053807644809b1605d4ac6264845'))
    or not exists (select 1 from pg_class where oid=to_regclass('spogliatoio.urne')
                   and relkind='r' and relowner=current_user::regrole and relrowsecurity)
  then raise exception 'Installazione diversa da quella prevista. Fermarsi.'; end if;
  lock table spogliatoio.urne in access exclusive mode;
  if exists(select 1 from spogliatoio.urne)
  then raise exception 'Sondaggio già in uso. Conservare la versione esistente.'; end if;
 end if;
end $verifica$;
create table if not exists spogliatoio.urne (
 gara text primary key,
 squadre jsonb not null,
 votanti jsonb not null default '{}',
 conteggi jsonb not null default '{}',
 fase text not null check (fase in ('open','closed','applied','skipped'))
);
alter table spogliatoio.urne enable row level security;
revoke all on spogliatoio.urne from public,anon,authenticated;

create or replace function public.sondaggio(gara_id text, azione text default 'leggi', scheda jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 c spogliatoio.club%rowtype;
 urna spogliatoio.urne%rowtype;
 sessione jsonb;
 master boolean;
 io text;
 g jsonb;
 squadre jsonb;
 elenco jsonb;
 attivi int;
 num int;
 voce text;
 lato text;
 scelta text;
 valore jsonb;
 premi jsonb := '{}';
 vincitore text;
 voto boolean := false;
begin
 -- Stesso controllo di attivazione del gruppo, senza fidarsi di ID forniti dal client.
 select * into strict c from spogliatoio.club where id=1 for update;
 sessione:=public.calcetto('read');
 if sessione->>'gate' is not null then raise exception 'Accesso non attivo'; end if;
 master:=coalesce((sessione->>'admin')::boolean,false);
 io:=sessione->>'me';
 g:=c.data->'matches'->gara_id;
 if g is null or not (g @> '{"done":true,"scoring":6,"surveyEnabled":true}')
    or jsonb_array_length(g->'a') is distinct from 5 or jsonb_array_length(g->'b') is distinct from 5
 then raise exception 'Sondaggio non disponibile'; end if;
 squadre:=jsonb_build_object('a',g->'a','b',g->'b');
 elenco:=(g->'a')||(g->'b');
 if (select count(distinct id) from jsonb_array_elements_text(elenco) p(id)
     where c.data->'players' ? id)<>10 or (not master and (io is null or not (elenco ? io)))
 then raise exception 'Solo per i partecipanti'; end if;
 if not master and azione not in ('leggi','vota') then raise exception 'Riservato al master'; end if;

 select count(distinct m.pid) into attivi
 from jsonb_each_text(c.members) m(uid,pid)
 join auth.users u on u.id::text=m.uid
 join spogliatoio.activation a on a.uid=u.id
 where elenco ? m.pid and u.id<>c.owner_uid and u.deleted_at is null
 and coalesce(u.encrypted_password,'')<>'' and (u.banned_until is null or u.banned_until<=now())
 and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex');

 select * into urna from spogliatoio.urne where gara=gara_id;
 if urna.gara is not null and (urna.squadre<>squadre or urna.fase is distinct from g#>>'{poll,phase}')
 then raise exception 'Verificare il referto prima di proseguire'; end if;

 if azione='apri' then
  if attivi<5 then raise exception 'Servono almeno 5 giocatori attivi su 10'; end if;
  if urna.gara is not null or g ? 'poll' then raise exception 'Sondaggio già aperto'; end if;
  insert into spogliatoio.urne(gara,squadre,fase) values(gara_id,squadre,'open') returning * into urna;
 elsif azione='vota' then
  if master or urna.fase is distinct from 'open' or urna.votanti ? io
  then raise exception 'Voto già inviato o non disponibile'; end if;
  if jsonb_typeof(scheda) is distinct from 'object' then raise exception 'Scheda non valida'; end if;
  for voce,valore in select key,value from jsonb_each(scheda) loop
   if voce !~ '^(mvp|defence|attack|playmaker|keeper)-(a|b)$'
      or jsonb_typeof(valore)<>'string' then raise exception 'Voce non valida'; end if;
   scelta:=valore#>>'{}';
   if scelta='' then continue; end if;
   lato:=right(voce,1);
   if scelta=io or not (g->lato ? scelta) then raise exception 'Scelta non valida'; end if;
   num:=coalesce((urna.conteggi #>> array[voce,scelta])::int,0);
   urna.conteggi:=urna.conteggi||jsonb_build_object(voce,
      coalesce(urna.conteggi->voce,'{}')||jsonb_build_object(scelta,num+1));
   voto:=true;
  end loop;
  if not voto then raise exception 'Scegli almeno un giocatore'; end if;
  update spogliatoio.urne set conteggi=urna.conteggi,votanti=urna.votanti||jsonb_build_object(io,true)
    where gara=gara_id returning * into urna;
 elsif azione='chiudi' then
  if urna.fase is distinct from 'open' or urna.votanti='{}' then raise exception 'Nessun voto o sondaggio chiuso'; end if;
  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop
   select case when count(*)=1 then min(key) end into vincitore
    from jsonb_each_text(valore) where value::int=(select max(value::int) from jsonb_each_text(valore));
   if vincitore is not null then premi:=premi||jsonb_build_object(voce,vincitore); end if;
  end loop;
  update spogliatoio.urne set fase='closed',conteggi='{}',votanti='{}' where gara=gara_id returning * into urna;
 elsif azione in ('assegna','salta') then
  if urna.fase is distinct from 'closed' then raise exception 'Decisione non disponibile'; end if;
  premi:=g#>'{poll,awards}';
  update spogliatoio.urne set fase=case when azione='assegna' then 'applied' else 'skipped' end
   where gara=gara_id returning * into urna;
 elsif azione is distinct from 'leggi' then raise exception 'Operazione non valida';
 end if;

 if azione in ('apri','chiudi','assegna','salta') then
  update spogliatoio.club set revision=revision+1,
   data=jsonb_set(data,array['matches',gara_id,'poll'],jsonb_build_object('phase',urna.fase,'awards',premi))
   where id=1;
 end if;
 return jsonb_build_object('phase',coalesce(urna.fase,'ready'),'voted',coalesce(urna.votanti ? io,false))
   ||case when master then jsonb_build_object('active',attivi,'submitted',
       (select count(*) from jsonb_object_keys(urna.votanti))) else '{}'::jsonb end;
end;
$$;
revoke all on function public.sondaggio(text,text,jsonb) from public,anon;
grant execute on function public.sondaggio(text,text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
-- Solo conteggi per la partita in corso. La soglia effettiva si verifica sulle formazioni finali.
with presenti as (
 select c.members,c.owner_uid,p.key as pid from spogliatoio.club c
 cross join lateral jsonb_each_text(c.responses->(c.data->>'active')) p
 where c.id=1 and p.value='yes' and c.data->'players' ? p.key
)
select 'Sondaggio installato' as esito, 5 as categorie,
 not has_table_privilege('authenticated','spogliatoio.urne','select') as urna_privata,
 not has_function_privilege('anon','public.sondaggio(text,text,jsonb)','execute') as accesso_protetto,
 (select count(*) from presenti) as presenti,
 (select count(distinct p.pid) from presenti p
 cross join lateral jsonb_each_text(p.members) m(uid,pid)
 join auth.users u on u.id::text=m.uid
 join spogliatoio.activation a on a.uid=u.id
 where p.pid=m.pid and u.id<>p.owner_uid and u.deleted_at is null
 and coalesce(u.encrypted_password,'')<>'' and (u.banned_until is null or u.banned_until<=now())
 and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex')) as presenti_attivi;
