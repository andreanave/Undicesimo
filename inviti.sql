-- Versione 26. Solo oggetti nuovi. Nessuna modifica alle iscrizioni durante il rilascio.
begin;
set local lock_timeout='4s';
create table spogliatoio.inviti(
 gruppo int references spogliatoio.club(id),
 scheda text,
 impronta text not null unique check(impronta ~ '^[0-9a-f]{64}$'),
 scadenza timestamptz not null,
 tentativo uuid,
 iniziato timestamptz,
 utente text,
 tentativi int not null default 0,
 primary key(gruppo,scheda)
);
alter table spogliatoio.inviti enable row level security;
revoke all on spogliatoio.inviti from public,anon,authenticated,service_role;

create function public.inviti_master(gid int,azione text,pid text default null,digest text default null,precedente timestamptz default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 r spogliatoio.inviti%rowtype;
 fine timestamptz;
begin
 if auth.uid() is null or (public.calcetto('read',jsonb_build_object('_club',gid))->>'admin') is distinct from 'true'
 then raise exception 'Solo il master attivo del gruppo'; end if;
 select * into strict c from spogliatoio.club where id=gid and owner_uid=auth.uid() for update;
 if azione='lista' then
  return jsonb_build_object('linked',(select coalesce(jsonb_agg(value),'[]') from jsonb_each_text(c.members)),
   'pending',(select coalesce(jsonb_object_agg(scheda,scadenza),'{}') from spogliatoio.inviti where gruppo=gid
   and not exists(select from jsonb_each_text(c.members) where value=scheda)));
 end if;
 if not coalesce(c.data->'players' ? pid,false) or exists(select from jsonb_each_text(c.members) where value=pid)
 then raise exception 'Scheda non disponibile'; end if;
 select * into r from spogliatoio.inviti where gruppo=gid and scheda=pid for update;
 if r.scadenza is distinct from precedente then raise exception 'Elenco cambiato. Riapri gli inviti.'; end if;
 if r.tentativo is not null and (r.iniziato>now()-interval '2 minutes' or
    exists(select from auth.users u where u.raw_app_meta_data->>'undicesimo_invito'=r.tentativo::text))
 then raise exception 'Attivazione in corso. Chiedi al giocatore di completarla.'; end if;
 if azione='revoca' and r.scheda is not null then
  delete from spogliatoio.inviti where gruppo=gid and scheda=pid;
  return 'true';
 end if;
 if azione is distinct from 'crea' or digest is null then raise exception 'Operazione non valida'; end if;
 fine:=clock_timestamp()+interval '7 days';
 insert into spogliatoio.inviti(gruppo,scheda,impronta,scadenza) values(gid,pid,digest,fine)
 on conflict(gruppo,scheda) do update set impronta=excluded.impronta,scadenza=excluded.scadenza,
    tentativo=null,iniziato=null,utente=null,tentativi=0;
 return to_jsonb(fine);
end;
$$;
revoke all on function public.inviti_master(int,text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.inviti_master(int,text,text,text,timestamptz) to authenticated;

-- Solo la funzione Edge può prenotare un nome e completare l'attivazione.
-- La prova di provenienza è un UUID in app_metadata scritto dalla Admin API.
create function public.riscatta_invito(digest text,azione text,alias text,ticket uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r spogliatoio.inviti%rowtype;
 c spogliatoio.club%rowtype;
 nuovo uuid;
begin
 if digest is null or alias is null or alias !~ '^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]$'
  or alias like '%..%' or alias !~ '[a-z]' then return '{"code":"invalid"}'; end if;
 -- Stesso ordine di blocco del master.
 select * into c from spogliatoio.club where id=(select gruppo from spogliatoio.inviti where impronta=digest) for update;
 select * into r from spogliatoio.inviti where impronta=digest and gruppo=c.id for update;
 if not found or not coalesce(c.data->'players' ? r.scheda,false) or
    exists(select from jsonb_each_text(c.members) where value=r.scheda)
 then return '{"code":"invalid"}'; end if;
 if azione in ('annulla','conferma') then
  if ticket is null or r.tentativo is distinct from ticket or r.utente is distinct from alias
  then return '{"code":"invalid"}'; end if;
 elsif azione is distinct from 'prenota' then return '{"code":"invalid"}'; end if;

 if r.tentativo is not null then
  select id into nuovo from auth.users where lower(email)=r.utente||'@undicesimo.invalid'
   and raw_app_meta_data->>'undicesimo_invito'=r.tentativo::text
   and email_confirmed_at is not null and deleted_at is null;
  if nuovo is not null then
   -- Recupera anche una risposta persa fra creazione Auth e collegamento.
   if nuovo=c.owner_uid or c.members ? nuovo::text or exists(select from spogliatoio.activation where uid=nuovo)
   then return '{"code":"invalid"}'; end if;
   update spogliatoio.club set members=members||jsonb_build_object(nuovo::text,r.scheda),revision=revision+1 where id=c.id;
   -- La password è già personale. Il marcatore non può coincidere con l'impronta di una provvisoria.
   insert into spogliatoio.activation(uid,initial_marker) values(nuovo,'personal');
   delete from spogliatoio.inviti where impronta=digest;
   return jsonb_build_object('code',case when azione='conferma' then 'ok' else 'recovered' end,'gid',c.id);
  end if;
  if azione='conferma' then return '{"code":"busy"}'; end if;
  if azione='annulla' then
   update spogliatoio.inviti set tentativo=null,utente=null,iniziato=null where impronta=digest;
   return '{"code":"released"}';
  end if;
  if r.iniziato>now()-interval '2 minutes' then return '{"code":"busy"}'; end if;
 end if;
 if r.scadenza<=now() or r.tentativi>=12 then return '{"code":"invalid"}'; end if;
 nuovo:=gen_random_uuid();
 update spogliatoio.inviti set tentativo=nuovo,utente=alias,iniziato=now(),tentativi=tentativi+1 where impronta=digest;
 return jsonb_build_object('code','ready','ticket',nuovo);
end;
$$;
revoke all on function public.riscatta_invito(text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.riscatta_invito(text,text,text,uuid) to service_role;
commit;
