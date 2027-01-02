create table spogliatoio.duelli (
 club_id integer not null references spogliatoio.club(id) on delete cascade,
 gara text not null, sfidante text not null, rivale text not null,
 criterio text not null check(criterio in ('gol','assist','mvp','attack','defence','keeper','playmaker')),
 stato text not null default 'invito' check(stato in ('invito','accettato','rifiutato','ritirato')),
 check(sfidante<>rivale)
);
create unique index duelli_coppia on spogliatoio.duelli(club_id,gara,least(sfidante,rivale),greatest(sfidante,rivale));
alter table spogliatoio.duelli enable row level security;
revoke all on spogliatoio.duelli from public,anon,authenticated;

create function public.duelli(gid integer,partita text,azione text default 'leggi',altro text default null,tipo text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 sessione jsonb;
 io text;
 g jsonb;
 aperta boolean;
 presenti jsonb;
 elenco jsonb;
begin
 if auth.uid() is null then raise exception 'Accesso richiesto'; end if;
 if azione='leggi' then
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
 if partita is distinct from c.data->>'active' then raise exception 'Partita cambiata'; end if;
 g:=c.data->'matches'->partita;
 aperta:=coalesce(g->>'done' is distinct from 'true' and g->>'awaitingVotes' is distinct from 'true'
  and clock_timestamp()<(((g->>'date')::date+(g->>'time')::time) at time zone 'Europe/Rome'),false);
 select coalesce(jsonb_agg(distinct r.key),'[]'::jsonb) into presenti
 from jsonb_each_text(c.responses->partita) r where r.value='yes' and c.data->'players' ? r.key
  and exists(select from jsonb_each_text(c.members) u where u.value=r.key);
 if azione is distinct from 'leggi' then
  if not aperta or io is null or altro is null or altro=io or tipo is null then raise exception 'Duello non disponibile'; end if;
  if azione in ('invita','accetta') and not (presenti ? io and presenti ? altro) then raise exception 'Verifica le presenze'; end if;
  if azione='invita' then
   insert into spogliatoio.duelli(club_id,gara,sfidante,rivale,criterio) values(gid,partita,io,altro,tipo)
    on conflict do nothing;
  elsif azione in ('accetta','rifiuta','ritira') then
   update spogliatoio.duelli set stato=case azione when 'accetta' then 'accettato' when 'ritira' then 'ritirato' else 'rifiutato' end
   where club_id=gid and gara=partita and stato='invito' and criterio=tipo
    and sfidante=case when azione='ritira' then io else altro end
    and rivale=case when azione='ritira' then altro else io end;
  else raise exception 'Azione non valida'; end if;
  if not found then raise exception 'Duello già aggiornato'; end if;
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('key',d.gara,'peer',case when d.sfidante=io then d.rivale else d.sfidante end,
  'sent',d.sfidante=io,'type',d.criterio,'status',d.stato) order by d.gara=partita desc, c.data->'matches'->d.gara->>'date' desc),'[]'::jsonb)
 into elenco from spogliatoio.duelli d where d.club_id=gid and io in (d.sfidante,d.rivale) and c.data->'matches' ? d.gara;
 return jsonb_build_object('player',io,'open',aperta,'present',presenti,'items',elenco);
end;
$$;
revoke all on function public.duelli(integer,text,text,text,text) from public,anon;
grant execute on function public.duelli(integer,text,text,text,text) to authenticated;
