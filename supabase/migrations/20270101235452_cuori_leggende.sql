-- Nessun elenco di persone nella risposta né nel documento condiviso del gruppo.
create table spogliatoio.cuori_leggende (
 club_id integer not null references spogliatoio.club(id) on delete cascade,
 leggenda text not null,
 giocatore text not null,
 primary key(club_id,leggenda,giocatore)
);
alter table spogliatoio.cuori_leggende enable row level security;
revoke all on spogliatoio.cuori_leggende from public,anon,authenticated;

create function public.cuori_leggende(gid integer,carta text default null,attivo boolean default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 sessione jsonb;
 io text;
 album jsonb;
 conteggi jsonb;
begin
 if auth.uid() is null or gid is null then raise exception 'Accesso richiesto'; end if;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 if sessione->>'gate' is not null or (sessione->>'club')::int is distinct from gid
   then raise exception 'Accesso non attivo'; end if;
 if attivo is null then
  select * into strict c from spogliatoio.club where id=gid;
 else
  select * into strict c from spogliatoio.club where id=gid for share;
 end if;
 io:=c.members->>auth.uid()::text;
 if auth.uid()=c.owner_uid and sessione->>'admin'='true' then
  select c.members->>b.player_uid::text into io from spogliatoio.master_in_campo b
    where b.club_id=gid and b.owner_uid=c.owner_uid;
 elsif io is null or io is distinct from sessione->>'me' then
  raise exception 'Accesso non attivo';
 end if;
 if not coalesce(c.data->'players' ? io,false) then io:=null; end if;
 album:=coalesce(c.data->'legends','{}'::jsonb);
 if attivo is not null then
  if io is null then raise exception 'Collega una figurina al tuo account'; end if;
  if carta is null or not (album ? carta) then raise exception 'Leggenda non disponibile'; end if;
  if attivo then
   insert into spogliatoio.cuori_leggende values(gid,carta,io) on conflict do nothing;
  else
   delete from spogliatoio.cuori_leggende where club_id=gid and leggenda=carta and giocatore=io;
  end if;
 end if;
 select coalesce(jsonb_object_agg(id,jsonb_build_object('total',totale,'mine',mio)),'{}'::jsonb)
 into conteggi from (
  select l.id,count(h.giocatore) as totale,coalesce(bool_or(h.giocatore=io),false) as mio
  from jsonb_object_keys(album) as l(id)
  left join spogliatoio.cuori_leggende h on h.club_id=gid and h.leggenda=l.id and c.data->'players' ? h.giocatore
  group by l.id
 ) t;
 return jsonb_build_object('enabled',io is not null,'cards',conteggi);
end $$;
revoke all on function public.cuori_leggende(integer,text,boolean) from public,anon;
grant execute on function public.cuori_leggende(integer,text,boolean) to authenticated;
