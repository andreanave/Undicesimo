-- V29, dopo avvisi.sql, inviti.sql e fine-gara.sql. Nessuna riscrittura dei dati.
begin;
set local lock_timeout='4s';
create function spogliatoio.gestione_rosa(gid int, azione text, pid text, impronta_link text, versione bigint)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 stato jsonb;
 account_id uuid;
 scade timestamptz;
begin
 if auth.uid() is null or (public.calcetto('read',jsonb_build_object('_club',gid))->>'admin') is distinct from 'true'
 then raise exception 'Solo il master attivo del gruppo'; end if;
 select * into strict c from spogliatoio.club where id=gid and owner_uid=auth.uid() for update;
 -- Espone solo gli identificativi pubblici delle schede di questo gruppo.
 select jsonb_build_object('linked',coalesce(jsonb_agg(m.scheda),'[]'),
  'active',coalesce(jsonb_agg(m.scheda) filter(where
    u.deleted_at is null and coalesce(u.encrypted_password,'')<>'' and (u.banned_until is null or u.banned_until<=now())
    and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex')),'[]'),
  'protected',coalesce(jsonb_agg(m.scheda) filter(where
    u.id is null or u.deleted_at is not null or u.banned_until>now()
    or exists(select from spogliatoio.master_in_campo where player_uid=u.id)
    or exists(select from spogliatoio.club d where d.owner_uid=u.id or (d.id<>gid and d.members ? m.account))),'[]'))
 into stato from jsonb_each_text(c.members) m(account,scheda)
 left join auth.users u on u.id=m.account::uuid
 left join spogliatoio.activation a on a.uid=u.id;
 if azione='lista' then
  return stato||jsonb_build_object('revision',c.revision,
   'pending',coalesce((select jsonb_object_agg(i.scheda,i.scadenza) from spogliatoio.inviti i where i.gruppo=gid),'{}'),
   'exhausted',coalesce((select jsonb_agg(i.scheda) from spogliatoio.inviti i where i.gruppo=gid and i.tentativi>=12),'[]'));
 end if;
 if azione is null or azione not in ('scollega','recupera')
   or (azione='recupera' and (impronta_link is null or impronta_link !~ '^[0-9a-f]{64}$'))
   or (azione='scollega' and impronta_link is not null)
 then raise exception 'Operazione non valida'; end if;
 if versione is distinct from c.revision then raise exception 'Rosa cambiata. Riapri la lista.'; end if;
 if pid is null or not coalesce(c.data->'players' ? pid,false)
   or not (stato->'linked' ? pid) or stato->'protected' ? pid
   or exists(select from spogliatoio.inviti where gruppo=gid and scheda=pid)
 then raise exception 'Scheda protetta o non disponibile'; end if;
 select key::uuid into strict account_id from jsonb_each_text(c.members) where value=pid;
 -- Il collegamento è per gruppo. Auth, altre rose e voti già espressi restano intatti.
 delete from spogliatoio.push_devices d where d.gid=gestione_rosa.gid and uid=account_id;
 update spogliatoio.club set members=members-account_id::text,revision=revision+1 where id=gid;
 if azione='recupera' then
  scade:=clock_timestamp()+interval '7 days';
  insert into spogliatoio.inviti(gruppo,scheda,impronta,scadenza) values(gid,pid,impronta_link,scade);
 end if;
 return jsonb_build_object('until',scade);
end;
$$;
revoke all on function spogliatoio.gestione_rosa(int,text,text,text,bigint) from public,anon,authenticated,service_role;
grant execute on function spogliatoio.gestione_rosa(int,text,text,text,bigint) to authenticated;
-- Il corpo SQL viene risolto alla creazione, senza concedere USAGE sullo schema privato.
create function public.gestione_rosa(gid int, azione text, pid text, impronta_link text, versione bigint)
returns jsonb language sql security invoker set search_path=''
begin atomic
 select spogliatoio.gestione_rosa(gid,azione,pid,impronta_link,versione);
end;
revoke all on function public.gestione_rosa(int,text,text,text,bigint) from public,anon,authenticated,service_role;
grant execute on function public.gestione_rosa(int,text,text,text,bigint) to authenticated;
commit;
