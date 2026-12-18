-- Undicesimo, PR 17. Eseguire il file intero soltanto dopo "Copia verificata".
-- Il blocco è atomico. Non inizializza il gruppo e non modifica i referti.
do $migrazione$
declare
 b spogliatoio.pr17_backup%rowtype;
 codice text;
begin
 set local lock_timeout = '4s';
 lock table spogliatoio.club in access exclusive mode;
 lock table spogliatoio.pr17_backup in share mode;
 select * into strict b from spogliatoio.pr17_backup where id=1;

 if not exists (select 1 from pg_class where oid='spogliatoio.pr17_backup'::regclass
                and relkind='r' and relowner=current_user::regrole and relrowsecurity)
    or has_schema_privilege('authenticated','spogliatoio','usage')
    or has_schema_privilege('anon','spogliatoio','usage')
    or has_table_privilege('anon','spogliatoio.pr17_backup','select,insert,update,delete')
    or has_table_privilege('authenticated','spogliatoio.pr17_backup','select,insert,update,delete')
 then raise exception 'Verificare il proprietario e i permessi della copia.'; end if;

 if b.gruppo ? 'team_rules' or not exists (select 1 from spogliatoio.club c
    where c.id=1 and c.owner_uid is not null and to_jsonb(c)-'team_rules'=b.gruppo)
 then raise exception 'Dati cambiati dopo la copia. Fermarsi senza sovrascriverla.'; end if;

 select md5(replace(prosrc,chr(13),'')) into strict codice from pg_proc
 where oid='public.calcetto(text,jsonb)'::regprocedure;
 if codice='4dbf6d649606f7e0d2a7718c7a219e11' then
  if pg_get_functiondef('public.calcetto(text,jsonb)'::regprocedure)
      is distinct from b.funzioni #>> '{calcetto,sql}'
     or exists (select 1 from pg_attribute where attrelid='spogliatoio.club'::regclass
                and attname='team_rules' and not attisdropped)
  then raise exception 'Schema o funzione diversi dal backup.'; end if;

  alter table spogliatoio.club add column team_rules jsonb not null default '[]';

-- Definizione identica a supabase.sql, verificata dal test di aggiornamento.
create or replace function public.calcetto(action text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 c spogliatoio.club%rowtype;
 u text:=auth.uid()::text;
 admin boolean;
 me text;
 mid text:=payload->>'mid';
 pid text:=payload->>'pid';
 val text:=payload->>'value';
 lock_reason text;
 profile jsonb;
 game jsonb;
 totals jsonb;
 aa jsonb:=payload->'a';
 bb jsonb:=payload->'b';
 pairs jsonb:=payload->'pairs';
 names jsonb;
 replies jsonb;
 imported boolean;
begin
 if u is null then raise exception 'Accesso richiesto'; end if;
 if action='read' then
  select * into c from spogliatoio.club where id=1;
 else
  select * into c from spogliatoio.club where id=1 for update;
 end if;
 admin:=coalesce(u=c.owner_uid::text,false);
 me:=case when not admin then c.members->>u end;
 -- Blocco applicato a ogni operazione, compresa la lettura del master.
 select case when a.initial_marker=encode(sha256(convert_to(au.encrypted_password,'UTF8')),'hex') then 'password' else 'ready' end
 into lock_reason from spogliatoio.activation a join auth.users au on au.id=a.uid
 where au.id=auth.uid() and au.deleted_at is null and coalesce(au.encrypted_password,'')<>''
 and (au.banned_until is null or au.banned_until<=now());
 if lock_reason is null or (not admin and (me is null or not coalesce(c.data->'players' ? me,false))) then
  lock_reason:='blocked';
 end if;
 if lock_reason<>'ready' then
  if action='read' then
   return jsonb_build_object('gate',lock_reason,'admin',false,'me',null,'data','{}'::jsonb,'responses','{}'::jsonb);
  end if;
  raise exception 'Accesso non attivo';
 end if;
 game:=c.data->'matches'->mid;
 if action='read' then
  return jsonb_build_object('gate',null,'uid',u,'admin',admin,'me',me,'data',c.data,
    'revision',c.revision,'responses',c.responses)
    || case when admin then jsonb_build_object('teamRules',c.team_rules) else '{}'::jsonb end;
 elsif action='profile' and me is not null then
  if payload is null or jsonb_typeof(payload)<>'object' or payload-'face'-'nickname'-'bio'<>'{}'::jsonb
    or (payload ? 'nickname' and (jsonb_typeof(payload->'nickname')<>'string' or length(payload->>'nickname')>18))
    or (payload ? 'bio' and (jsonb_typeof(payload->'bio')<>'string' or length(payload->>'bio')>160))
    or (payload ? 'face' and jsonb_typeof(payload->'face') not in ('object','null'))
    or length(payload::text)>2500 then raise exception 'Profilo non valido'; end if;
  if exists (
    select 1 from jsonb_each(case when jsonb_typeof(payload->'face')='object' then payload->'face' else '{}'::jsonb end) f
    where jsonb_typeof(f.value)<>'number' or f.value::text !~ '^[0-9]{1,2}$' or f.key !~ '^[a-z]{2,16}$'
   ) then raise exception 'Avatar non valido'; end if;
  profile:=(c.data->'players'->me)||payload;
  if profile->'face'='null'::jsonb then profile:=profile-'face'; end if;
  update spogliatoio.club set data=jsonb_set(data,array['players',me],profile),revision=revision+1 where id=1;
 elsif action='save' and admin and jsonb_typeof(payload->'data')='object' then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  -- Anche i client precedenti usano save per modificare le squadre.
  -- Un aggiornamento estraneo alle formazioni non invalida le gare già salvate.
  mid:=payload->'data'->>'active';
  game:=payload->'data'->'matches'->mid;
  if game is not null and (game->'a' is distinct from c.data->'matches'->mid->'a'
     or game->'b' is distinct from c.data->'matches'->mid->'b'
     or mid is distinct from c.data->>'active') and not (game ? 'done')
     and exists (select 1 from jsonb_array_elements(c.team_rules) p(pair)
      where (game->'a' ? (pair->>0) and game->'a' ? (pair->>1))
         or (game->'b' ? (pair->>0) and game->'b' ? (pair->>1)))
   then raise exception 'La formazione viola una regola di incompatibilità'; end if;
  update spogliatoio.club set data=payload->'data',revision=revision+1 where id=1;
 elsif action='team-rules' and admin then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  if jsonb_typeof(pairs) is distinct from 'array' or jsonb_array_length(pairs)>200 then raise exception 'Regole non valide'; end if;
  if exists (select 1 from jsonb_array_elements(pairs) p(pair)
   where case when jsonb_typeof(pair)<>'array' then true else
    jsonb_array_length(pair)<>2 or jsonb_typeof(pair->0)<>'string' or jsonb_typeof(pair->1)<>'string'
    or pair->>0=pair->>1 or not (c.data->'players' ? (pair->>0)) or not (c.data->'players' ? (pair->>1)) end)
   then raise exception 'Regole non valide'; end if;
  update spogliatoio.club set team_rules=pairs,revision=revision+1 where id=1;
 elsif action='lineup' and admin and mid=c.data->>'active' and game is not null and not (game ? 'done') then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  if jsonb_typeof(aa) is distinct from 'array' or jsonb_typeof(bb) is distinct from 'array'
   or jsonb_typeof(payload->'imported') is distinct from 'boolean' then raise exception 'Formazione non valida'; end if;
  imported:=(payload->>'imported')::boolean;
  names:=aa||bb;
  if jsonb_array_length(aa)<>jsonb_array_length(bb) or jsonb_array_length(names) not between 4 and 16
   or jsonb_array_length(names)>coalesce((game->>'size')::int,0)
   or (imported and jsonb_array_length(names)<>(game->>'size')::int)
   or (select count(distinct value) from jsonb_array_elements(names))<>jsonb_array_length(names)
   or exists (select 1 from jsonb_array_elements(names) p(value)
    where jsonb_typeof(value)<>'string' or not (c.data->'players' ? (value#>>'{}')))
   then raise exception 'Formazione non valida'; end if;
  if exists (select 1 from jsonb_array_elements(c.team_rules) p(pair)
    where (aa ? (pair->>0) and aa ? (pair->>1)) or (bb ? (pair->>0) and bb ? (pair->>1)))
   then raise exception 'La formazione viola una regola di incompatibilità'; end if;
  replies:=coalesce(c.responses->mid,'{}'::jsonb);
  if imported then
   select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into replies from jsonb_each(replies) where value<>'"yes"'::jsonb;
   replies:=replies||(select jsonb_object_agg(id,'yes') from jsonb_array_elements_text(names) p(id));
  elsif exists(select 1 from jsonb_each_text(replies) p(key,value) where value='yes' and not(names ? key))
   or exists(select 1 from jsonb_array_elements_text(names) p(id) where replies->>id is distinct from 'yes')
   then raise exception 'Presenze cambiate, riprova'; end if;
  update spogliatoio.club
  set data=jsonb_set(data,array['matches',mid],game||jsonb_build_object('a',aa,'b',bb,'official',true)),
      responses=c.responses||jsonb_build_object(mid,replies),revision=revision+1 where id=1;
 elsif action='reply' and (admin or me=pid) and c.data->'players' ? pid
  and mid=c.data->>'active' and not (game ? 'done') and val in ('yes','no') then
  update spogliatoio.club set responses=responses||jsonb_build_object(mid,coalesce(responses->mid,'{}')||jsonb_build_object(pid,val)),revision=revision+1 where id=1;
 elsif action='vote' and game->>'done'='true' and not (game ? 'tally')
   and game->'eligible' ? me and game->'eligible' ? val and val<>me then
  insert into spogliatoio.voted values(mid,me) on conflict do nothing;
  if not found then raise exception 'Hai già votato'; end if;
  insert into spogliatoio.counts values(mid,val,1)
    on conflict(match_id,candidate) do update set total=spogliatoio.counts.total+1;
 elsif action='close' and admin and game->>'done'='true' and not (game ? 'tally') then
  select jsonb_object_agg(k,coalesce(total,0)) into totals from jsonb_object_keys(game->'eligible') k
    left join spogliatoio.counts on candidate=k and match_id=mid;
  update spogliatoio.club set data=jsonb_set(data,array['matches',mid,'tally'],totals),revision=revision+1 where id=1;
 else raise exception 'Operazione non consentita'; end if;
 return 'true'::jsonb;
end;
$$;

 elsif codice is distinct from '88ae6252c9a80089c36d1acf6a79fc5d' then
  raise exception 'Versione inattesa di calcetto. Fermarsi.';
 end if;

 -- Anche in caso di ripetizione, ogni verifica deve passare prima della conferma.
 if not exists (select 1 from spogliatoio.club c where c.id=1
    and c.team_rules='[]'::jsonb and to_jsonb(c)-'team_rules'=b.gruppo)
    or not exists (select 1 from pg_attribute where attrelid='spogliatoio.club'::regclass
       and attname='team_rules' and not attisdropped and attnotnull and atttypid='jsonb'::regtype)
 then raise exception 'Verifica dei dati fallita.'; end if;

 if not exists (select 1 from pg_proc where oid='public.calcetto(text,jsonb)'::regprocedure
    and md5(replace(prosrc,chr(13),''))='88ae6252c9a80089c36d1acf6a79fc5d' and prosecdef)
    or has_function_privilege('anon','public.calcetto(text,jsonb)','execute')
    or not has_function_privilege('authenticated','public.calcetto(text,jsonb)','execute')
    or pg_get_functiondef('spogliatoio.enroll(text,text)'::regprocedure)
       is distinct from b.funzioni #>> '{enroll,sql}'
    or exists (select 1 from pg_proc where oid in ('public.calcetto(text,jsonb)'::regprocedure,
                                                 'spogliatoio.enroll(text,text)'::regprocedure)
       and ((b.funzioni->proname::text) - 'sql') is distinct from jsonb_build_object('owner',proowner,'acl',proacl))
    or b.permessi is distinct from
       (select jsonb_object_agg(relname,jsonb_build_object('rls',relrowsecurity,'owner',relowner,'acl',relacl))
        from pg_class where relnamespace='spogliatoio'::regnamespace
        and relname in ('club','activation','counts','voted','polso') and relkind='r')
 then raise exception 'Funzioni o permessi inattesi. Migrazione annullata.'; end if;
end $migrazione$;

select 'Migrazione verificata' as esito, c.revision as revisione,
 (select count(*) from jsonb_object_keys(c.data->'players')) as rosa,
 (select count(*) from jsonb_object_keys(c.data->'matches')) as gare,
 to_jsonb(c)-'team_rules'=b.gruppo as dati_invariati,
 c.team_rules='[]'::jsonb as regole_vuote
from spogliatoio.club c join spogliatoio.pr17_backup b using(id)
where c.id=1 and (select md5(replace(prosrc,chr(13),'')) from pg_proc
 where oid='public.calcetto(text,jsonb)'::regprocedure)='88ae6252c9a80089c36d1acf6a79fc5d';
