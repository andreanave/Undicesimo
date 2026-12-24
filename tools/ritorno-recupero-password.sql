-- Revoca tutti i link di recupero. Nessun aggiornamento di Auth o dei gruppi.
begin;
set local lock_timeout='4s';
drop function public.consuma_recupero(text,text);
drop function spogliatoio.consuma_recupero(text,text);
drop function public.recupero_master(int,text,text,text,bigint);
drop function spogliatoio.recupero_master(int,text,text,text,bigint);
drop function spogliatoio.destinatario_recupero(int,text);
drop table spogliatoio.recuperi;
commit;
