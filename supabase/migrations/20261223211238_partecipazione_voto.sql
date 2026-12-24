-- V30. Durante il voto il master distingue chi può votare e chi deve attivare l’accesso.
-- Modifica solo la risposta a stato. Controlla la versione prima e dopo la sostituzione.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
do $migrazione$
declare
 funzione regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
 prima constant text:=$prima$||case when master then jsonb_build_object('active',jsonb_array_length(abilitati),'submitted',inviate) else '{}'::jsonb end;$prima$;
 dopo constant text:=$dopo$||case when master then jsonb_build_object('active',jsonb_array_length(abilitati),'submitted',inviate) else '{}'::jsonb end
   ||case when master and aperto then (
     select jsonb_build_object(
       'pending',coalesce(jsonb_agg(p.id order by p.pos) filter(where abilitati ? p.id),'[]'::jsonb),
       'inactive',coalesce(jsonb_agg(p.id order by p.pos) filter(where not (abilitati ? p.id)),'[]'::jsonb))
     from jsonb_array_elements_text(elenco) with ordinality p(id,pos)
     where not (coalesce(urna.votanti,'{}'::jsonb) ? p.id)
   ) else '{}'::jsonb end;$dopo$;
begin
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from '1aa97d30514b2a1d652774a61eb636ae'
 then raise exception 'Versione di fine_gara inattesa. Controllare le modifiche locali.'; end if;
 execute replace(pg_get_functiondef(funzione),prima,dopo);
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from 'a1d834079336afd7fd368d25993f6a30'
 then raise exception 'Aggiornamento di fine_gara non riuscito.'; end if;
end;
$migrazione$;
commit;
