-- Nessuna riscrittura dello storico. Salvare separatamente eventuali collegamenti privati.
begin;
set local lock_timeout='4s';
lock table spogliatoio.club in share row exclusive mode;
do $$
begin
 if exists(select 1 from spogliatoio.urne u join spogliatoio.club c on c.id=u.club_id
   where u.fase='open' and not coalesce(c.data->'matches'->u.gara ? 'done',false))
 then raise exception 'Ci sono schede in corso. Concludere la partita prima del ritorno.'; end if;
end;
$$;
drop trigger proteggi_schede on spogliatoio.club;
drop function spogliatoio.proteggi_schede();
drop function public.fine_gara(int,text,text,jsonb);
drop table spogliatoio.master_in_campo;
commit;
