-- v30.2 · Conteggi aggregati temporanei, accessibili solo al master dopo la chiusura.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
lock table spogliatoio.club in share row exclusive mode;
alter table spogliatoio.urne add column if not exists totali_premi jsonb not null default '{}'::jsonb;
do $migrazione$
declare
 funzione regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
 corpo text:=pg_get_functiondef(funzione);
begin
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from 'b40ea351d274a896d09a30e892ea5d42'
 then raise exception 'Versione inattesa di fine_gara'; end if;
 corpo:=replace(corpo,$a$if operazione='dubbi' then return urna.sospesi; end if;$a$,$b$if operazione='dubbi' then
   if payload @> '{"totals":true}' then
    return jsonb_build_object('leaders',urna.sospesi,'totals',urna.totali_premi);
   end if;
   return urna.sospesi;
  end if;$b$);
 corpo:=replace(corpo,$a$set sospesi='{}' where$a$,$b$set sospesi='{}',totali_premi='{}' where$b$);
 corpo:=replace(corpo,$a$-- Delle voci irrisolte conservare solo gli ID in testa. Nessun conteggio o votante.
  update spogliatoio.urne u set sospesi=coalesce(($a$,$b$-- Solo per i premi sospesi, conservare primo punteggio e totale valido.
  update spogliatoio.urne u set totali_premi=coalesce((
    select jsonb_object_agg(t.key,(
      select jsonb_build_object('votes',max(x.value::int),'valid',sum(x.value::int))
      from jsonb_each_text(t.value) x
    )) from jsonb_each(urna.conteggi) t where not (premi ? t.key)
  ),'{}'::jsonb), sospesi=coalesce(($b$);
 execute corpo;
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from '77e634be37678da62938b14fd1b7eb83'
 then raise exception 'Verifica di fine_gara fallita'; end if;
end;
$migrazione$;
update spogliatoio.urne set totali_premi='{}' where sospesi='{}' and totali_premi<>'{}';
commit;
