-- Eseguire nel SQL Editor di un progetto Supabase dedicato.
begin;
create schema if not exists spogliatoio;
revoke all on schema spogliatoio from public, anon, authenticated;
create table if not exists spogliatoio.club (
 id int primary key check (id=1),
 owner_uid uuid,
 revision bigint not null default 0,
 data jsonb not null default '{}',
 responses jsonb not null default '{}',
 members jsonb not null default '{}',
 requests jsonb not null default '{}'
);
insert into spogliatoio.club(id) values(1) on conflict do nothing;
create table if not exists spogliatoio.voted (
 match_id text, player text, primary key(match_id,player)
);
create table if not exists spogliatoio.counts (
 match_id text, candidate text, total int not null, primary key(match_id,candidate)
);
alter table spogliatoio.club enable row level security;
alter table spogliatoio.voted enable row level security;
alter table spogliatoio.counts enable row level security;

create or replace function public.calcetto(action text, payload jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 c spogliatoio.club%rowtype;
 u text:=auth.uid()::text;
 admin boolean;
 me text;
 mid text:=payload->>'mid';
 pid text:=payload->>'pid';
 val text:=payload->>'value';
 target text:=payload->>'uid';
 game jsonb;
 totals jsonb;
begin
 if u is null then raise exception 'Accesso richiesto'; end if;
 if action='read' then
  select * into c from spogliatoio.club where id=1;
 else
  select * into c from spogliatoio.club where id=1 for update;
 end if;
 admin:=coalesce(u=c.owner_uid::text,false);
 me:=c.members->>u;
 game:=c.data->'matches'->mid;
 if action='read' then
  if not admin and me is null then
   return jsonb_build_object('gate','request','uid',u,'admin',false,'data','{}'::jsonb,'responses','{}'::jsonb,'me',null,'requests','{}'::jsonb,'members','{}'::jsonb);
  end if;
  return jsonb_build_object('gate',null,'uid',u,'admin',admin,'me',me,'data',c.data,
    'revision',c.revision,'responses',c.responses,'members',case when admin then c.members else '{}' end,
    'requests',case when admin then c.requests else '{}' end);
 elsif action='request' and me is null and length(trim(val)) between 1 and 60 then
  update spogliatoio.club set requests=requests||jsonb_build_object(u,val) where id=1;
 elsif action='allow' and admin and (target=u or c.requests ? target or c.members ? target) then
  if pid is not null and (not coalesce(c.data->'players' ? pid,false) or exists(
    select 1 from jsonb_each_text(c.members) where key<>target and value=pid
  )) then raise exception 'Profilo non disponibile'; end if;
  update spogliatoio.club set members=case when pid is null then members-target else members||jsonb_build_object(target,pid) end,
    requests=requests-target where id=1;
 elsif action='save' and admin and jsonb_typeof(payload->'data')='object' then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  update spogliatoio.club set data=payload->'data',revision=revision+1 where id=1;
 elsif action='reply' and (admin or me=pid) and c.data->'players' ? pid
  and mid=c.data->>'active' and not (game ? 'done') and val in ('yes','no') then
  update spogliatoio.club set responses=responses||jsonb_build_object(mid,coalesce(responses->mid,'{}')||jsonb_build_object(pid,val)),revision=revision+1 where id=1;
 elsif action='vote' and game->>'done'='true' and not (game ? 'tally')
   and game->'eligible' ? me and game->'eligible' ? val and val<>me then
  insert into spogliatoio.voted values(mid,me) on conflict do nothing;
  if not found then raise exception 'Hai già votato'; end if;
  insert into spogliatoio.counts values(mid,val,1)
    on conflict(match_id,candidate) do update set total=spogliatoio.counts.total+1;
 elsif action='close' and admin and game->>'done'='true' and not (game ? 'tally') then
  select jsonb_object_agg(k,coalesce(total,0)) into totals from jsonb_object_keys(game->'eligible') k
    left join spogliatoio.counts on candidate=k and match_id=mid;
  update spogliatoio.club set data=jsonb_set(data,array['matches',mid,'tally'],totals),revision=revision+1 where id=1;
 else raise exception 'Operazione non consentita'; end if;
 return 'true'::jsonb;
end;
$$;
revoke all on function public.calcetto(text,jsonb) from public,anon;
grant execute on function public.calcetto(text,jsonb) to authenticated;
commit;
-- Dopo il primo login, eseguire separatamente con il proprio UID:
-- update spogliatoio.club set owner_uid='INSERISCI-UID' where id=1;
