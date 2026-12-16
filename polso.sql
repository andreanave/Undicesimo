-- Undicesimo · link fisso facoltativo. Eseguire dopo supabase.sql.
-- Ripetibile. Non cambia account, gare, punteggi o link già generati.
begin;
create table if not exists spogliatoio.polso (
 id int primary key check (id=1),
 owner_uid uuid not null references auth.users(id) on delete cascade,
 impronta bytea not null
);
alter table spogliatoio.polso enable row level security;
revoke all on spogliatoio.polso from public,anon,authenticated;

-- Il controllo del master include il cambio della password iniziale.
create or replace function public.gestisci_polso(operazione text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 chiave text;
begin
 if (public.calcetto('read')->>'admin') is distinct from 'true' then
  raise exception 'Riservato al master';
 end if;
 if operazione='stato' then
  return jsonb_build_object('attivo',exists(select 1 from spogliatoio.polso where owner_uid=auth.uid()));
 elsif operazione='crea' then
  chiave:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into spogliatoio.polso values(1,auth.uid(),sha256(convert_to(chiave,'UTF8')))
  on conflict (id) do update set owner_uid=excluded.owner_uid,impronta=excluded.impronta;
  return jsonb_build_object('chiave',chiave);
 elsif operazione='revoca' then
  delete from spogliatoio.polso where id=1;
  return jsonb_build_object('attivo',false);
 end if;
 raise exception 'Operazione non valida';
end;
$$;
revoke all on function public.gestisci_polso(text) from public,anon,authenticated;
grant execute on function public.gestisci_polso(text) to authenticated;

-- Il Watch non ha una sessione. Restituisce la sola formazione attiva.
create or replace function public.leggi_polso(chiave text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
 dati jsonb;
 risposte jsonb;
 gara jsonb;
 codice text;
 elenco jsonb;
 nomi jsonb;
 n int;
begin
 if chiave is null or chiave !~ '^[0-9a-f]{64}$' then return '{"stato":"revocato"}'::jsonb; end if;
 select c.data,c.responses into dati,risposte
 from spogliatoio.polso p join spogliatoio.club c on c.id=p.id and c.owner_uid=p.owner_uid
 join auth.users u on u.id=p.owner_uid join spogliatoio.activation a on a.uid=u.id
 where p.impronta=sha256(convert_to(chiave,'UTF8'))
 and u.deleted_at is null and (u.banned_until is null or u.banned_until<=now())
 and coalesce(u.encrypted_password,'')<>'' and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex');
 if not found then return '{"stato":"revocato"}'::jsonb; end if;
 codice:=dati->>'active';
 gara:=dati->'matches'->codice;
 if gara is null or gara->>'done'='true' then return '{"stato":"pausa"}'::jsonb; end if;
 if jsonb_typeof(gara->'a') is distinct from 'array' or jsonb_typeof(gara->'b') is distinct from 'array' then
  return '{"stato":"attesa"}'::jsonb;
 end if;
 elenco:=(gara->'a')||(gara->'b');
 n:=jsonb_array_length(elenco);
 risposte:=risposte->codice;
 if n not between 4 and 16 or n<>2*jsonb_array_length(gara->'a')
  or n<>(select count(distinct value) from jsonb_array_elements_text(elenco))
  or n<>(select count(*) from jsonb_each_text(risposte) where value='yes' and dati->'players' ? key)
  or exists(select 1 from jsonb_array_elements_text(elenco) where risposte->>value is distinct from 'yes'
    or nullif(trim(dati->'players'->value->>'name'),'') is null)
 then return '{"stato":"attesa"}'::jsonb; end if;
 select jsonb_agg(dati->'players'->value->>'name' order by ordinality) into nomi
 from jsonb_array_elements_text(elenco) with ordinality;
 return jsonb_build_object('mid',codice,'date',gara->>'date','a',gara->'a','b',gara->'b','names',nomi);
end;
$$;
revoke all on function public.leggi_polso(text) from public,anon,authenticated;
grant execute on function public.leggi_polso(text) to anon;
notify pgrst,'reload schema';
commit;
