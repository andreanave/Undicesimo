begin;
lock table spogliatoio.inviti in access exclusive mode;
do $$
begin
 if exists(select from spogliatoio.inviti) then raise exception 'Inviti presenti. Conservare il modulo.'; end if;
end $$;
drop function public.riscatta_invito(text,text,text,uuid),public.inviti_master(int,text,text,text,timestamptz);
drop table spogliatoio.inviti;
commit;
