-- La designazione è privata e scade alla chiusura. Non altera i dieci presenti.
begin;
set local lock_timeout='4s';
set local search_path=pg_catalog;
lock table spogliatoio.club in share row exclusive mode;
create table spogliatoio.arbitri_voto (
 club_id integer not null references spogliatoio.club(id) on delete cascade,
 partita text not null,
 profilo text not null,
 primary key(club_id,partita)
);
alter table spogliatoio.arbitri_voto enable row level security;
revoke all on spogliatoio.arbitri_voto from public,anon,authenticated;

do $mig$
declare
 f regprocedure:='public.fine_gara(integer,text,text,jsonb)'::regprocedure;
 corpo text:=pg_get_functiondef(f);
begin
 if (select md5(prosrc) from pg_proc where oid=f) is distinct from 'f6eb13f5db64f6268edef172323e6f1f'
 then raise exception 'Versione inattesa di fine_gara'; end if;
 corpo:=replace(corpo,' abilitati jsonb;',$b$ abilitati jsonb;
 arbitro text;
 candidabili jsonb;
 votanti_ammessi jsonb;$b$);
 -- Solo dopo la verifica delle due cinquine. I candidati ai premi restano in g.
 corpo:=replace(corpo,$a$ if operazione is distinct from 'stato' and not master and not coalesce(elenco ? io,false)$a$,
 $b$ select a.profilo into arbitro from spogliatoio.arbitri_voto a
  where a.club_id=gid and a.partita=fine_gara.gara and not (elenco ? a.profilo);
 votanti_ammessi:=case when arbitro is null then elenco else elenco||jsonb_build_array(arbitro) end;
 if operazione is distinct from 'stato' and not master and not coalesce(votanti_ammessi ? io,false)$b$);
 corpo:=replace(corpo,'where elenco ? m.pid and u.id<>c.owner_uid',
  'where (votanti_ammessi ? m.pid or master) and u.id<>c.owner_uid');
 corpo:=replace(corpo,$a$ if not coalesce(abilitati ? io,false)$a$,$b$ if master then
  select coalesce(jsonb_agg(p.id order by p.id),'[]') into candidabili
   from jsonb_array_elements_text(abilitati) p(id)
   where c.data->'players' ? p.id and not (elenco ? p.id);
  select coalesce(jsonb_agg(p.id),'[]') into abilitati
   from jsonb_array_elements_text(abilitati) p(id) where votanti_ammessi ? p.id;
 end if;
 if not coalesce(abilitati ? io,false)$b$);
 corpo:=replace(corpo,'if not master and not coalesce(elenco ? io,false)',
  'if not master and not coalesce(votanti_ammessi ? io,false)');
 corpo:=replace(corpo,$a$'submitted',inviate)$a$,$b$'submitted',inviate,
    'referee',arbitro,'refereeOptions',candidabili,
    'refereeVoted',coalesce(urna.votanti ? arbitro,false))$b$);
 corpo:=replace(corpo,'10-inviate-(case','jsonb_array_length(votanti_ammessi)-inviate-(case');
 corpo:=replace(corpo,'jsonb_array_elements_text(elenco) with ordinality','jsonb_array_elements_text(votanti_ammessi) with ordinality');
 corpo:=replace(corpo,$a$ if operazione='vota' then$a$,$b$ if operazione='arbitro' then
  if not master or auth.uid() is distinct from c.owner_uid then raise exception 'Riservato al master'; end if;
  if coalesce(urna.votanti ? arbitro,false) then raise exception 'L’arbitro ha già votato'; end if;
  if (payload->>'revision')::bigint is distinct from c.revision or payload->>'previous' is distinct from arbitro
    or jsonb_typeof(payload->'referee') is distinct from 'string'
  then raise exception 'Riapri la scelta dell’arbitro'; end if;
  scelta:=payload->>'referee';
  if scelta<>'' and not (candidabili ? scelta) then raise exception 'Scegli un profilo attivo fuori campo'; end if;
  delete from spogliatoio.arbitri_voto a where a.club_id=gid and a.partita=fine_gara.gara;
  if scelta<>'' then
   insert into spogliatoio.arbitri_voto(club_id,partita,profilo) values(gid,gara,scelta);
  end if;
  update spogliatoio.club set revision=revision+1 where id=gid;
  return 'true';
 end if;
 if operazione='vota' then$b$);
 corpo:=replace(corpo,$a$ -- Accetta solo esito$a$,$b$ delete from spogliatoio.arbitri_voto a where a.club_id=gid and a.partita=fine_gara.gara;
 -- Accetta solo esito$b$);
 execute corpo;
 if (select md5(prosrc) from pg_proc where oid=f) is distinct from '90fa0cf92debc000cf99feb7fddb3bf9'
 then raise exception 'Aggiornamento di fine_gara non riuscito'; end if;
end $mig$;
commit;
