-- Solo RPC autenticate. Nessuna bozza o scelta individuale nel documento condiviso.
create table spogliatoio.bozze (
 club_id integer primary key references spogliatoio.club(id),
 gara text not null, formazione jsonb not null
);
create table spogliatoio.pronostici (
 club_id integer not null references spogliatoio.club(id),
 gara text not null, giocatore text not null,
 segno text not null check(segno in ('1','X','2')),
 squadre jsonb not null,
 primary key(club_id,gara,giocatore)
);
alter table spogliatoio.bozze enable row level security;
alter table spogliatoio.pronostici enable row level security;
revoke all on spogliatoio.bozze,spogliatoio.pronostici from public,anon,authenticated;

create function public.bozza_squadre(gid integer,gara text,azione text default 'leggi',versione bigint default null,proposta jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 sessione jsonb;
 g jsonb;
 f jsonb;
 elenco jsonb;
begin
 if azione='leggi' then
  select * into strict c from spogliatoio.club where id=gid;
 else
  select * into strict c from spogliatoio.club where id=gid for update;
 end if;
 if auth.uid() is null or c.owner_uid is distinct from auth.uid() then raise exception 'Solo il master può gestire la bozza'; end if;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 if sessione->>'gate' is not null or sessione->>'admin' is distinct from 'true'
   or (sessione->>'club')::int is distinct from gid then raise exception 'Accesso non attivo'; end if;
 g:=c.data->'matches'->gara;
 if g is null or gara is distinct from c.data->>'active' or g ?| array['done','poll','awaitingVotes'] then
  raise exception 'La partita non è disponibile';
 end if;
 if azione='leggi' then
  if g->>'official'='true' then return null; end if;
  return (select b.formazione from spogliatoio.bozze b where b.club_id=gid and b.gara=bozza_squadre.gara);
 end if;
 if versione is distinct from c.revision then raise exception 'Presenze o squadre cambiate. Riapri la partita.'; end if;
 if azione='ritira' then
  if g->>'official' is distinct from 'true' or g->>'date' is null or g->>'time' is null
    or clock_timestamp()>=((g->>'date')::date+(g->>'time')::time) at time zone 'Europe/Rome'
    or exists(select from spogliatoio.urne u where u.club_id=gid and u.gara=bozza_squadre.gara)
   then raise exception 'Puoi ritirare le squadre solo prima del calcio d’inizio'; end if;
  f:=g;
 elsif azione='salva' and g->>'official' is distinct from 'true' then
  f:=proposta;
 else raise exception 'Riapri la formazione';
 end if;
 if jsonb_typeof(f->'a') is distinct from 'array' or jsonb_typeof(f->'b') is distinct from 'array'
    or jsonb_array_length(f->'a')<>jsonb_array_length(f->'b') then raise exception 'Formazione non valida'; end if;
 elenco:=(f->'a')||(f->'b');
 if jsonb_array_length(elenco) not between 4 and least(16,(g->>'size')::int)
    or (select count(distinct p.id) from jsonb_array_elements_text(elenco) p(id)
        where c.data->'players' ? p.id and elenco ? p.id)<>jsonb_array_length(elenco)
   then raise exception 'Controlla i giocatori'; end if;
 f:=jsonb_build_object('a',f->'a','b',f->'b','origin',case when f->>'origin'='suggested' then 'suggested' else 'changed' end);
 insert into spogliatoio.bozze values(gid,gara,f)
 on conflict (club_id) do update set gara=excluded.gara,formazione=excluded.formazione;
 if azione='ritira' then
  update spogliatoio.club set revision=revision+1,
   data=jsonb_set(data,array['matches',gara],(g-'official'-'origin')||'{"a":[],"b":[]}'::jsonb) where id=gid;
 else
  update spogliatoio.club set revision=revision+1 where id=gid;
 end if;
 return f;
end $$;
revoke all on function public.bozza_squadre(integer,text,text,bigint,jsonb) from public,anon;
grant execute on function public.bozza_squadre(integer,text,text,bigint,jsonb) to authenticated;

-- Un segno per figurina, anche se il master accede da entrambi i profili.
create function public.pronostico(gid integer,gara text,segno text default null,formazione jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 sessione jsonb;
 g jsonb;
 io text;
 inizio timestamptz;
 elenco jsonb;
 squadre_gara jsonb;
 fase text;
 mia text;
 tabella jsonb;
begin
 if auth.uid() is null then raise exception 'Accesso richiesto'; end if;
 if segno is null then
  select * into strict c from spogliatoio.club where id=gid;
 else
  select * into strict c from spogliatoio.club where id=gid for update;
 end if;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 if sessione->>'gate' is not null or (sessione->>'club')::int is distinct from gid then raise exception 'Accesso non attivo'; end if;
 io:=sessione->>'me';
 if sessione->>'admin'='true' and auth.uid()=c.owner_uid then
  select c.members->>b.player_uid::text into io from spogliatoio.master_in_campo b
    where b.club_id=gid and b.owner_uid=c.owner_uid;
 end if;
 if not coalesce(c.data->'players' ? io,false) then io:=null; end if;
 g:=c.data->'matches'->gara;
 if gara is distinct from c.data->>'active' then raise exception 'Partita cambiata. Riapri la pagina.'; end if;
 inizio:=((g->>'date')::date+(g->>'time')::time) at time zone 'Europe/Rome';
 elenco:=(g->'a')||(g->'b');
 squadre_gara:=jsonb_build_object('a',g->'a','b',g->'b');
 fase:=case
  when g is null then 'empty'
  when g->>'done'='true' then 'final'
  when g->>'awaitingVotes'='true' or inizio is null or clock_timestamp()>=inizio then 'closed'
  when g->>'official' is distinct from 'true' or g->'a' is null or g->'b' is null
    or jsonb_array_length(g->'a')<>jsonb_array_length(g->'b') or jsonb_array_length(elenco)<4
    or (select count(distinct p.id) from jsonb_array_elements_text(elenco) p(id)
      where c.data->'players' ? p.id and c.responses->gara->>p.id='yes')<>jsonb_array_length(elenco)
    or (select count(*) from jsonb_each_text(c.responses->gara) r where r.value='yes' and c.data->'players' ? r.key)<>jsonb_array_length(elenco)
    then 'waiting'
  else 'open' end;
 if segno is not null then
  if io is null then raise exception 'Serve una figurina collegata'; end if;
  if segno not in ('1','X','2') or fase<>'open' or clock_timestamp()>=inizio
    or formazione is distinct from (squadre_gara||jsonb_build_object('date',g->'date','time',g->'time'))
    then raise exception 'Pronostico chiuso o squadre cambiate. Ricarica la partita.'; end if;
  insert into spogliatoio.pronostici values(gid,gara,io,segno,squadre_gara)
   on conflict on constraint pronostici_pkey do update set segno=excluded.segno,squadre=excluded.squadre;
 end if;
 select p.segno into mia from spogliatoio.pronostici p
  where p.club_id=gid and p.gara=pronostico.gara and p.giocatore=io and p.squadre @> squadre_gara and p.squadre <@ squadre_gara;
 -- Il risultato viene riletto dal referto. Una rettifica non duplica i punti.
 with gare as (
  select p.giocatore,p.segno,c.data->'matches'->p.gara as partita,p.squadre
  from spogliatoio.pronostici p where p.club_id=gid and c.data->'players' ? p.giocatore
 ), esiti as (
  select giocatore,gare.segno,case
    when jsonb_typeof(partita->'score')='array' then sign((partita#>>'{score,0}')::int-(partita#>>'{score,1}')::int)
    else (partita->>'outcome')::int end as esito
  from gare where partita->>'done'='true' and partita @> squadre
    and squadre @> jsonb_build_object('a',partita->'a','b',partita->'b')
 ), punti as (
  select giocatore,count(*) as giocate,
   count(*) filter(where esiti.segno=case esito when 1 then '1' when 0 then 'X' else '2' end) as punti
  from esiti where esito in (-1,0,1) group by giocatore
 )
 select coalesce(jsonb_agg(to_jsonb(r) order by r.punti desc,r.giocatore),'[]'::jsonb) into tabella from punti r;
 return jsonb_build_object('phase',fase,'player',io,'pick',mia,'kickoff',inizio,'standings',tabella,
    'remaining',greatest(0,extract(epoch from inizio-clock_timestamp())));
end $$;
revoke all on function public.pronostico(integer,text,text,jsonb) from public,anon;
grant execute on function public.pronostico(integer,text,text,jsonb) to authenticated;
