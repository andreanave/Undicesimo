-- Solo per il master nel SQL Editor. Nessun identificativo di autenticazione in uscita.
select p.key as scheda,p.value->>'name' as giocatore,
 case when exists(select 1 from jsonb_each_text(c.members) m where m.value=p.key)
      then 'Già collegata' else 'Libera' end as stato
from spogliatoio.club c cross join lateral jsonb_each(c.data->'players') p
where c.id=1 order by giocatore;
