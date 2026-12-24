-- Solo operatore, dentro una transazione con SET LOCAL premi.gruppo e premi.gara.
-- Prima verificare che la copia sia quella immediatamente precedente alla chiusura.
do $restore$
declare
 v_gruppo int:=current_setting('premi.gruppo')::int;
 partita text:=current_setting('premi.gara');
 urna spogliatoio.urne%rowtype;
 copia jsonb;
 referto jsonb;
 voce record;
 primi jsonb;
 massimo int;
 validi int;
 aggregati jsonb:='{}';
begin
 select data->'matches'->partita into strict referto from spogliatoio.club where id=v_gruppo for update;
 select * into strict urna from spogliatoio.urne where club_id=v_gruppo and gara=partita for update;
 if urna.fase<>'closed' or referto#>>'{poll,phase}' is distinct from 'closed'
    or urna.sospesi='{}' or urna.totali_premi<>'{}' then raise exception 'Premi non ripristinabili'; end if;
 select t.v into strict copia from spogliatoio.pr30_backup b, lateral jsonb_array_elements(b.urne) t(v)
 where b.id=v_gruppo and t.v->>'gara'=partita and t.v->>'fase'='open' and t.v->'squadre'=urna.squadre;
 for voce in select * from jsonb_each(urna.sospesi) loop
  select max(value::int),sum(value::int) into massimo,validi from jsonb_each_text(copia->'conteggi'->voce.key);
  select jsonb_agg(key order by key) into primi from jsonb_each_text(copia->'conteggi'->voce.key) where value::int=massimo;
  if primi is distinct from voce.value or massimo<1 or 2*massimo>validi
  then raise exception 'Conteggi incompatibili'; end if;
  aggregati:=aggregati||jsonb_build_object(voce.key,jsonb_build_object('votes',massimo,'valid',validi));
 end loop;
 update spogliatoio.urne set totali_premi=aggregati where club_id=v_gruppo and gara=partita;
end;
$restore$;
