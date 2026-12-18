-- Solo per annullare la migrazione PR 17 prima di nuove scritture.
-- Il contenuto del gruppo deve già corrispondere alla copia. Nessun ripristino alla cieca.
begin;
set local lock_timeout = '4s';
lock table spogliatoio.club in access exclusive mode;
lock table spogliatoio.pr17_backup in share mode;
do $ritorno$
declare
 b spogliatoio.pr17_backup%rowtype;
begin
 if not exists (select 1 from pg_class where oid='spogliatoio.pr17_backup'::regclass
                and relowner=current_user::regrole and relrowsecurity)
    or has_table_privilege('authenticated','spogliatoio.pr17_backup','update')
    or has_table_privilege('anon','spogliatoio.pr17_backup','update')
 then raise exception 'Verificare il proprietario e i permessi della copia.'; end if;
 select * into strict b from spogliatoio.pr17_backup where id=1;
 if b.gruppo ? 'team_rules' or not exists (
    select 1 from spogliatoio.club c where id=1 and team_rules='[]'::jsonb
    and to_jsonb(c)-'team_rules'=b.gruppo)
 then raise exception 'Dati cambiati. Non effettuare il ripristino.'; end if;
 if (select md5(replace(prosrc,chr(13),'')) from pg_proc
     where oid='public.calcetto(text,jsonb)'::regprocedure) is distinct from '88ae6252c9a80089c36d1acf6a79fc5d'
    or pg_get_functiondef('spogliatoio.enroll(text,text)'::regprocedure)
       is distinct from b.funzioni #>> '{enroll,sql}'
    or exists (select 1 from pg_proc where oid in ('public.calcetto(text,jsonb)'::regprocedure,
                                                 'spogliatoio.enroll(text,text)'::regprocedure)
       and ((b.funzioni->proname::text) - 'sql') is distinct from jsonb_build_object('owner',proowner,'acl',proacl))
    or b.permessi is distinct from
       (select jsonb_object_agg(relname,jsonb_build_object('rls',relrowsecurity,'owner',relowner,'acl',relacl))
        from pg_class where relnamespace='spogliatoio'::regnamespace
        and relname in ('club','activation','counts','voted','polso') and relkind='r')
 then raise exception 'Funzioni o permessi diversi da quelli previsti.'; end if;
 execute b.funzioni #>> '{calcetto,sql}';
 alter table spogliatoio.club drop column team_rules;
 if pg_get_functiondef('public.calcetto(text,jsonb)'::regprocedure) is distinct from b.funzioni #>> '{calcetto,sql}'
    or not exists (select 1 from spogliatoio.club c where id=1 and to_jsonb(c)=b.gruppo)
 then raise exception 'Verifica del ripristino fallita.'; end if;
end $ritorno$;
commit;
