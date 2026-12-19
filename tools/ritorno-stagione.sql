-- Solo prima del primo utilizzo. Disattivare prima il client e la funzione avvisi.
begin;
set local lock_timeout='4s';
lock table spogliatoio.club, spogliatoio.push_keys, spogliatoio.push_devices, spogliatoio.push_last in access exclusive mode;
do $guard$
begin
 if exists(select from spogliatoio.push_keys) or exists(select from spogliatoio.push_devices)
 or exists(select from spogliatoio.push_last) or exists(select from spogliatoio.club c,
 lateral jsonb_each(c.data->'matches') g where g.value ?| array['bench','origin'])
 then raise exception 'Versione già utilizzata. Conservare i dati e correggere in avanti.'; end if;
end $guard$;
drop function public.avvisi_privati(int,uuid,text,jsonb), public.convocazione(int,text,jsonb);
drop table spogliatoio.push_keys, spogliatoio.push_devices, spogliatoio.push_last;
notify pgrst,'reload schema';
commit;
