-- V30, gruppo già aggiornato alla v29. Nessuna riscrittura di utenti, rose o urne.
begin;
set local lock_timeout='4s';
create table spogliatoio.recuperi (
 gruppo integer references spogliatoio.club(id) on delete cascade,
 scheda text,
 proprietario uuid not null,
 giocatore uuid not null,
 versione_accesso text not null,
 impronta text not null unique check(impronta ~ '^[0-9a-f]{64}$'),
 scadenza timestamptz not null,
 primary key(gruppo,scheda)
);
alter table spogliatoio.recuperi enable row level security;
revoke all on spogliatoio.recuperi from public,anon,authenticated,service_role;

-- Verifica nuovamente tutti i vincoli quando il giocatore usa il link.
create function spogliatoio.destinatario_recupero(gid int,pid text)
returns table (account_id uuid, nome text, versione text)
language sql stable set search_path='' as $$
 select u.id,split_part(u.email,'@',1),
  encode(sha256(convert_to(u.email||':'||u.encrypted_password,'UTF8')),'hex')
 from spogliatoio.club c
 cross join lateral jsonb_each_text(c.members) m(account,scheda)
 join auth.users u on u.id=m.account::uuid
 join spogliatoio.activation a on a.uid=u.id
 where c.id=gid and m.scheda=pid and c.data->'players' ? pid
 and u.email_confirmed_at is not null and u.deleted_at is null
 and (u.banned_until is null or u.banned_until<=now())
 and u.email ~ '^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]@undicesimo[.]invalid$'
 and coalesce(u.encrypted_password,'')<>''
 and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex')
 and not exists(select from spogliatoio.master_in_campo where player_uid=u.id)
 and not exists(select from spogliatoio.club d where d.owner_uid=u.id or (d.id<>gid and d.members ? m.account))
 and not exists(select from spogliatoio.inviti i where i.gruppo=gid and i.scheda=pid)
$$;
revoke all on function spogliatoio.destinatario_recupero(int,text) from public,anon,authenticated,service_role;

create function spogliatoio.recupero_master(gid int,pid text,azione text,impronta_link text,versione bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 persona record;
 fine timestamptz;
begin
 select * into c from spogliatoio.club where id=gid and owner_uid=auth.uid() for update;
 if not found or (public.calcetto('read',jsonb_build_object('_club',gid))->>'admin') is distinct from 'true'
 then raise exception 'Solo il master attivo del gruppo'; end if;
 if versione is distinct from c.revision then raise exception 'Rosa cambiata. Riapri la lista.'; end if;
 if azione='revoca' then
  delete from spogliatoio.recuperi where gruppo=gid and scheda=pid;
  return 'true';
 end if;
 if azione is distinct from 'crea' or impronta_link is null or impronta_link !~ '^[0-9a-f]{64}$'
 then raise exception 'Richiesta non valida'; end if;
 if not exists(select from jsonb_array_elements(auth.jwt()->'amr') t
   where t->>'method'='password' and (t->>'timestamp')::bigint
   between extract(epoch from now())-300 and extract(epoch from now())+30)
 then raise exception 'Conferma di nuovo la password del master.'; end if;
 select * into persona from spogliatoio.destinatario_recupero(gid,pid);
 if not found then raise exception 'Account protetto o non attivo.'; end if;
 fine:=clock_timestamp()+interval '30 minutes';
 insert into spogliatoio.recuperi values (gid,pid,c.owner_uid,persona.account_id,persona.versione,impronta_link,fine)
 on conflict (gruppo,scheda) do update set proprietario=excluded.proprietario,giocatore=excluded.giocatore,
  versione_accesso=excluded.versione_accesso,impronta=excluded.impronta,scadenza=excluded.scadenza;
 return jsonb_build_object('username',persona.nome,'until',fine);
end;
$$;
revoke all on function spogliatoio.recupero_master(int,text,text,text,bigint) from public,anon,authenticated,service_role;
grant execute on function spogliatoio.recupero_master(int,text,text,text,bigint) to authenticated;
create function public.recupero_master(gid int,pid text,azione text,impronta_link text,versione bigint)
returns jsonb language sql security invoker set search_path=''
begin atomic
 select spogliatoio.recupero_master(gid,pid,azione,impronta_link,versione);
end;
revoke all on function public.recupero_master(int,text,text,text,bigint) from public,anon,authenticated,service_role;
grant execute on function public.recupero_master(int,text,text,text,bigint) to authenticated;

-- Un solo riscatto. Un errore successivo di Auth richiede un link nuovo.
create function spogliatoio.consuma_recupero(digest text,alias_utente text)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 r spogliatoio.recuperi%rowtype;
begin
 select * into c from spogliatoio.club where id=(select gruppo from spogliatoio.recuperi where impronta=digest) for update;
 if not found then return null; end if;
 delete from spogliatoio.recuperi where gruppo=c.id and impronta=digest returning * into r;
 if not found or r.scadenza<=clock_timestamp() or r.proprietario is distinct from c.owner_uid then return null; end if;
 if not exists(select from spogliatoio.destinatario_recupero(c.id,r.scheda) d
    where d.account_id=r.giocatore and d.versione=r.versione_accesso and d.nome=alias_utente)
 then return null; end if;
 return r.giocatore;
end;
$$;
revoke all on function spogliatoio.consuma_recupero(text,text) from public,anon,authenticated,service_role;
grant execute on function spogliatoio.consuma_recupero(text,text) to service_role;
create function public.consuma_recupero(digest text,alias_utente text)
returns uuid language sql security invoker set search_path=''
begin atomic
 select spogliatoio.consuma_recupero(digest,alias_utente);
end;
revoke all on function public.consuma_recupero(text,text) from public,anon,authenticated,service_role;
grant execute on function public.consuma_recupero(text,text) to service_role;
commit;
