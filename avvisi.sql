-- Solo la funzione Edge con ruolo di servizio può leggere iscrizioni o chiavi.
begin;
create table spogliatoio.push_keys (
 singleton boolean primary key default true check(singleton),
 keys jsonb not null
);
create table spogliatoio.push_devices (
 gid int references spogliatoio.club(id) on delete cascade,
 uid uuid not null references auth.users(id) on delete cascade,
 endpoint text check(length(endpoint) between 20 and 1800),
 subscription jsonb not null, primary key(gid,endpoint)
);
create table spogliatoio.push_last (
 gid int references spogliatoio.club(id) on delete cascade,
 mid text, kind text, sent_at timestamptz not null, primary key(gid,mid,kind)
);
alter table spogliatoio.push_keys enable row level security;
alter table spogliatoio.push_devices enable row level security;
alter table spogliatoio.push_last enable row level security;
revoke all on spogliatoio.push_keys,spogliatoio.push_devices,spogliatoio.push_last from public,anon,authenticated;

create function public.avvisi_privati(gruppo int, utente uuid, op text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 partita jsonb;
 elenco jsonb;
 endpoint_ text:=arg->>'endpoint';
 gara text:=arg->>'mid';
begin
 select * into strict c from spogliatoio.club where id=gruppo for update;
 if utente is null or not exists(select from auth.users u join spogliatoio.activation a on u.id=a.uid
  where u.id=utente and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
  and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex'))
 then raise exception 'Accesso non attivo'; end if;
 if op in ('state','on','off') then
  if not (c.members ? utente::text) then raise exception 'Giocatore non disponibile'; end if;
  if op='state' then
   insert into spogliatoio.push_keys(keys) values(arg->'keys') on conflict do nothing;
  elsif op='on' then
   delete from spogliatoio.push_devices where endpoint=endpoint_ and uid<>utente;
   if (select count(*) from spogliatoio.push_devices where gid=gruppo and uid=utente and endpoint<>endpoint_)>=5
    then raise exception 'Troppi dispositivi'; end if;
   insert into spogliatoio.push_devices values(gruppo,utente,endpoint_,arg)
   on conflict(gid,endpoint) do update set subscription=excluded.subscription,uid=excluded.uid;
  else
   delete from spogliatoio.push_devices where gid=gruppo and uid=utente and endpoint=endpoint_;
  end if;
  return jsonb_build_object('key',(select keys->>'publicKey' from spogliatoio.push_keys),
   'enabled',exists(select from spogliatoio.push_devices where gid=gruppo and uid=utente and endpoint=endpoint_));
 end if;
 if c.owner_uid is distinct from utente then raise exception 'Riservato al master'; end if;
 if op='expired' then
  delete from spogliatoio.push_devices where gid=gruppo and endpoint=endpoint_;
  return '{}'::jsonb;
 end if;
 partita:=c.data->'matches'->gara;
 elenco:=(partita->'a')||(partita->'b');
 if partita is null or jsonb_array_length(elenco)=0 or op is null or op not in ('teams','vote')
   or (op='vote' and partita#>>'{poll,phase}' is distinct from 'open')
   or (op='teams' and (gara is distinct from c.data->>'active' or partita ? 'done' or partita->>'official' is distinct from 'true'
      or exists(select from jsonb_array_elements_text(elenco) p where c.responses->gara->>p.value is distinct from 'yes')
      or exists(select from jsonb_each_text(c.responses->gara) r where r.value='yes' and not(elenco ? r.key))))
 then raise exception 'Partita non disponibile'; end if;
 select coalesce(jsonb_agg(d.subscription),'[]'::jsonb) into elenco
 from spogliatoio.push_devices d join auth.users u on u.id=d.uid join spogliatoio.activation a on a.uid=u.id
 where d.gid=gruppo and elenco ? (c.members->>d.uid::text) and u.deleted_at is null
   and (u.banned_until is null or u.banned_until<=now())
   and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex');
 if jsonb_array_length(elenco)>0 then
  insert into spogliatoio.push_last values(gruppo,gara,op,now())
   on conflict(gid,mid,kind) do update set sent_at=now() where spogliatoio.push_last.sent_at<now()-interval '10 minutes';
  if not found then return '{"limited":true}'::jsonb; end if;
 end if;
 return jsonb_build_object('devices',elenco,'keys',(select keys from spogliatoio.push_keys));
end;
$$;
revoke all on function public.avvisi_privati(int,uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.avvisi_privati(int,uuid,text,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
