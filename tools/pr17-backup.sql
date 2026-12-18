-- Undicesimo, prima della PR 17. Eseguire il file intero nel SQL Editor.
-- L'unica scrittura permanente è la copia privata. Niente modifiche alla gara.
do $backup$
declare
 originale jsonb;
 definizioni jsonb;
 autorizzazioni jsonb;
begin
 set local lock_timeout = '4s';
 lock table spogliatoio.club in share mode;
 if exists (select 1 from pg_attribute where attrelid='spogliatoio.club'::regclass
            and attname='team_rules' and not attisdropped)
    or (select md5(replace(prosrc,chr(13),'')) from pg_proc
        where oid='public.calcetto(text,jsonb)'::regprocedure) is distinct from '4dbf6d649606f7e0d2a7718c7a219e11'
    or (select md5(replace(prosrc,chr(13),'')) from pg_proc
        where oid='spogliatoio.enroll(text,text)'::regprocedure) is distinct from 'df8aa464439bac1f6cf1dc18b1266f33'
 then raise exception 'Versione diversa dalla base della PR 17. Fermarsi.'; end if;
 if not exists (select 1 from spogliatoio.club where id=1 and owner_uid is not null
                 and jsonb_typeof(data->'players')='object' and jsonb_typeof(data->'matches')='object')
    or not (select relrowsecurity from pg_class where oid='spogliatoio.club'::regclass)
    or has_schema_privilege('authenticated','spogliatoio','usage')
    or has_schema_privilege('anon','spogliatoio','usage')
 then raise exception 'Gruppo o permessi da controllare.'; end if;

 -- Una copia precedente si può solo verificare, mai sostituire.
 if to_regclass('spogliatoio.pr17_backup') is null then
  create table spogliatoio.pr17_backup (
   id integer primary key check (id=1), creato timestamptz not null default now(),
   gruppo jsonb not null, funzioni jsonb not null, permessi jsonb not null
  );
  alter table spogliatoio.pr17_backup enable row level security;
  revoke all on spogliatoio.pr17_backup from public, anon, authenticated;
 end if;
 if not exists (select 1 from pg_class where oid='spogliatoio.pr17_backup'::regclass
                and relkind='r' and relowner=current_user::regrole and relrowsecurity)
    or has_table_privilege('anon','spogliatoio.pr17_backup','select,insert,update,delete')
    or has_table_privilege('authenticated','spogliatoio.pr17_backup','select,insert,update,delete')
 then raise exception 'Proprietario o permessi della copia da controllare.'; end if;
 lock table spogliatoio.pr17_backup in share row exclusive mode;

  select to_jsonb(c),
   (select jsonb_object_agg(proname,jsonb_build_object(
     'sql',pg_get_functiondef(oid),'owner',proowner,'acl',proacl))
    from pg_proc where oid in ('public.calcetto(text,jsonb)'::regprocedure,
                                'spogliatoio.enroll(text,text)'::regprocedure)),
   (select jsonb_object_agg(relname,jsonb_build_object(
     'rls',relrowsecurity,'owner',relowner,'acl',relacl))
    from pg_class where relnamespace='spogliatoio'::regnamespace
    and relname in ('club','activation','counts','voted','polso') and relkind='r')
 into strict originale, definizioni, autorizzazioni
 from spogliatoio.club c where id=1;

 if not exists (select 1 from spogliatoio.pr17_backup) then
  insert into spogliatoio.pr17_backup(id,gruppo,funzioni,permessi)
  values(1,originale,definizioni,autorizzazioni);
 end if;

 -- Ricostruzione tipizzata in memoria, senza creare tabelle temporanee.
 if not exists (
  select 1 from spogliatoio.pr17_backup b
  where b.id=1 and b.gruppo=originale and b.funzioni=definizioni and b.permessi=autorizzazioni
    and to_jsonb(jsonb_populate_record(null::spogliatoio.club,b.gruppo))=originale
 ) then raise exception 'Copia diversa dallo stato attuale. Fermarsi senza sovrascriverla.'; end if;
end $backup$;

select 'Copia verificata' as esito, gruppo->>'revision' as revisione,
 (select count(*) from jsonb_object_keys(gruppo->'data'->'players')) as rosa,
 (select count(*) from jsonb_object_keys(gruppo->'data'->'matches')) as gare
from spogliatoio.pr17_backup where id=1;
