-- Modifica soltanto la validazione delle scelte del master.
begin;
do $mig$
declare f regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
begin
 if (select md5(prosrc) from pg_proc where oid=f)<>'b7c69b2843b6a244f9f89af264750690' then raise exception 'Versione inattesa di fine_gara'; end if;
 execute replace(pg_get_functiondef(f),$prima$if g->>'pointsRule'='shared-31' and scelta<>'' then
    if coalesce((urna.totali_premi#>>array[voce,'votes'])::int,0)<2 or jsonb_array_length(valore)>2
    then raise exception 'Premio non assegnabile'; end if;
    if jsonb_array_length(valore)=2 then
     if scelta<>':pair' then raise exception 'Scegli il premio condiviso o nessun premio'; end if;
     premi:=premi||jsonb_build_object(voce,valore);
     continue;
    end if;
   end if;$prima$,$dopo$if g->>'pointsRule'='shared-31' and scelta<>'' then
    if coalesce((urna.totali_premi#>>array[voce,'votes'])::int,0)<2
    then raise exception 'Premio non assegnabile'; end if;
    if jsonb_typeof((payload->'decisions'->voce))='array' then
     if jsonb_array_length((payload->'decisions'->voce))<>2
        or jsonb_typeof((payload->'decisions'->voce)->0)<>'string' or jsonb_typeof((payload->'decisions'->voce)->1)<>'string'
        or (payload->'decisions'->voce)->0=(payload->'decisions'->voce)->1 or not (valore @> (payload->'decisions'->voce))
     then raise exception 'Premio condiviso non assegnabile'; end if;
     premi:=premi||jsonb_build_object(voce,(payload->'decisions'->voce));
     continue;
    elsif scelta=':pair' and jsonb_array_length(valore)=2 then
     premi:=premi||jsonb_build_object(voce,valore);
     continue;
    end if;
   end if;$dopo$);
 if (select md5(prosrc) from pg_proc where oid=f)<>'f6eb13f5db64f6268edef172323e6f1f' then raise exception 'Verifica fine_gara fallita'; end if;
end $mig$;
commit;
