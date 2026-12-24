-- v31 · Ripristino della RPC dopo la verifica dei referti.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
lock table spogliatoio.club in share row exclusive mode;
do $migrazione$
declare
 funzione regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
 corpo text:=pg_get_functiondef(funzione);
begin
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from 'b7c69b2843b6a244f9f89af264750690'
 then raise exception 'Versione inattesa di fine_gara'; end if;
 if exists(select from spogliatoio.club c,lateral jsonb_each(c.data->'matches') m where m.value->>'pointsRule'='shared-31')
 then raise exception 'Verificare prima i referti v31'; end if;
 corpo:=replace(corpo,$a$   if g->>'pointsRule'='shared-31' and scelta<>'' then
    if coalesce((urna.totali_premi#>>array[voce,'votes'])::int,0)<2 or jsonb_array_length(valore)>2
    then raise exception 'Premio non assegnabile'; end if;
    if jsonb_array_length(valore)=2 then
     if scelta<>':pair' then raise exception 'Scegli il premio condiviso o nessun premio'; end if;
     premi:=premi||jsonb_build_object(voce,valore);
     continue;
    end if;
   end if;
   if jsonb_typeof(payload->'decisions'->voce)$a$,$b$   if jsonb_typeof(payload->'decisions'->voce)$b$);
 corpo:=replace(corpo,$a$'submitted',inviate) else '{}'::jsonb end
   ||case when master and aperto and inviate>=5 then (
     -- Solo conteggi aggregati. Ogni avversario può recuperare al massimo
     -- un voto per scheda mancante, salvo il proprio autovoto.
     with candidati as (
      select categoria||'-'||colore campo, pid,
       coalesce((urna.conteggi#>>array[categoria||'-'||colore,pid])::int,0) punti,
       10-inviate-(case when urna.votanti ? pid then 0 else 1 end) margine
      from unnest(array['mvp','defence','attack','playmaker','keeper']) categoria,
       unnest(array['a','b']) colore, lateral jsonb_array_elements_text(g->colore) as giocatore(pid)
     ), graduatoria as (
      select *,max(punti) over(partition by campo) primo from candidati
     ), esiti as (
      select campo, max(primo)>=2 and count(*) filter(where punti=primo)=1 and
        bool_and(punti=primo or punti+margine<primo) stabile,
        max(primo)>0 and count(*) filter(where punti=primo)>1 pari
      from graduatoria group by campo
     )
     select jsonb_build_object('stable',count(*) filter(where stabile),'ties',count(*) filter(where pari)) from esiti
   ) else '{}'::jsonb end$a$,$b$'submitted',inviate) else '{}'::jsonb end$b$);
 corpo:=replace(corpo,$a$'done',true,'scoring',6,'pointsRule','shared-31','outcome',esito$a$,$b$'done',true,'scoring',6,'outcome',esito$b$);
 corpo:=replace(corpo,$a$  -- Con meno di cinque schede si può chiudere solo senza premi di voto.
  if inviate<5 then urna.conteggi:='{}'; end if;
  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop$a$,$b$  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop$b$);
 corpo:=replace(corpo,$a$count(*)=1 and max(value::int)>=2 and 2*max(value::int)>$a$,$b$count(*)=1 and 2*max(value::int)>$b$);
 execute corpo;
 if (select md5(prosrc) from pg_proc where oid=funzione) is distinct from '77e634be37678da62938b14fd1b7eb83'
 then raise exception 'Verifica di fine_gara fallita'; end if;
end;
$migrazione$;
do $guard$
declare
 f regprocedure:='spogliatoio.proteggi_schede()'::regprocedure;
begin
 if (select md5(prosrc) from pg_proc where oid=f) is distinct from 'e7f872e4e6728b47ee3c42405e70f72a' then raise exception 'Trigger inatteso'; end if;
 execute replace(pg_get_functiondef(f),$a$'spotlight','resultsAt','pointsRule']$a$,$b$'spotlight','resultsAt']$b$);
 if (select md5(prosrc) from pg_proc where oid=f) is distinct from '72b9b859c858c4f061e4a8b2a4cfd9c5' then raise exception 'Trigger non aggiornato'; end if;
end;
$guard$;
commit;
