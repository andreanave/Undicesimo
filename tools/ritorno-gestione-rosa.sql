-- V29. Ritira solo la nuova operazione. Gli inviti già emessi restano validi.
begin;
set local lock_timeout='4s';
drop function public.gestione_rosa(int,text,text,text,bigint);
drop function spogliatoio.gestione_rosa(int,text,text,text,bigint);
commit;
