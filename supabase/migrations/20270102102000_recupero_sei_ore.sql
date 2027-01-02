-- Aggiorna solo la scadenza dei nuovi link. Mantiene firma, controlli e privilegi.
do $migration$
declare
 definition text:=pg_get_functiondef('spogliatoio.recupero_master(integer,text,text,text,bigint)'::regprocedure);
begin
 if position('fine:=clock_timestamp()+interval ''30 minutes'';' in definition)=0 then
  raise exception 'Scadenza inattesa per recupero_master';
 end if;
 execute replace(definition,'fine:=clock_timestamp()+interval ''30 minutes'';','fine:=clock_timestamp()+interval ''6 hours'';');
end
$migration$;
