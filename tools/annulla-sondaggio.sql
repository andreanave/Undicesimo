-- Annullamento riservato al proprietario prima della prima apertura.
-- Per una funzione già in uso mantenere i dati e preparare una correzione.
begin;
set local lock_timeout='4s';
lock table spogliatoio.club in share mode;
lock table spogliatoio.urne in access exclusive mode;
do $verifica$
begin
 if exists(select 1 from spogliatoio.urne)
    or exists(select 1 from spogliatoio.club c cross join lateral jsonb_each(c.data->'matches') m
              where m.value ? 'poll')
 then raise exception 'Sondaggio già in uso. Conservare urna e funzione.'; end if;
end $verifica$;
drop function public.sondaggio(text,text,jsonb);
drop table spogliatoio.urne;
notify pgrst,'reload schema';
commit;
