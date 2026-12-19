-- Passaggio dalla versione b1d1b0e. Non importa rose o dati di prova.
begin;
set local lock_timeout='4s';
do $guard$
begin
 if exists(select 1 from (values
   ('public.calcetto(text,jsonb)','88ae6252c9a80089c36d1acf6a79fc5d'),
   ('public.sondaggio(text,text,jsonb)','e745053807644809b1605d4ac6264845'),
   ('public.gestisci_polso(text)','86a00c04e2a48375ad3707e0fc057713'),
   ('public.leggi_polso(text)','746eafdecc633fc4c1d8bc6589ff6e4f')
 ) v(sig,hash) left join pg_proc p on p.oid=to_regprocedure(sig)
 where md5(replace(p.prosrc,chr(13),'')) is distinct from hash)
 or has_schema_privilege('authenticated','spogliatoio','usage') or has_schema_privilege('anon','spogliatoio','usage')
 then raise exception 'Versione o permessi incompatibili'; end if;
end $guard$;
create sequence spogliatoio.club_seq as integer start 2;
alter table spogliatoio.club drop constraint club_id_check,
 add column settings jsonb not null default '{"name":"Gruppo","place":"","time":"20:00","day":3}';
alter table spogliatoio.polso drop constraint polso_id_check;
alter table spogliatoio.urne drop constraint urne_pkey, add column club_id integer not null default 1 references spogliatoio.club(id),
 add primary key(club_id,gara);
create unique index club_nome on spogliatoio.club(owner_uid,lower(trim(settings->>'name')));

-- Tutte le scritture passano per il vincolo, anche dai vecchi client.
create function spogliatoio.verifica_rosa() returns trigger language plpgsql set search_path='' as $$
begin
 if jsonb_typeof(new.data->'players') is distinct from 'object' or length(new.settings->>'name') not between 1 and 36
 then raise exception 'Gruppo o rosa non validi.'; end if;
 if exists(select 1 from jsonb_each(new.data->'players') p
    where (p.value ? 'number' and p.value->'number'<>'null'::jsonb and
       (jsonb_typeof(p.value->'number')<>'number' or p.value->>'number' !~ '^[1-9][0-9]?$'))
    or (p.value ? 'age' and p.value->'age'<>'null'::jsonb and
       (jsonb_typeof(p.value->'age')<>'number' or p.value->>'age' !~ '^([1-9][0-9]?|1[01][0-9]|120)$'))
    or (p.value ? 'role' and coalesce(p.value->>'role','') not in ('Da definire','Difensore','Centrocampista','Attaccante')))
 then raise exception 'Numero, età o ruolo non validi.'; end if;
 if exists(select 1 from jsonb_each(new.data->'players') p where p.value->>'number' is not null
   group by p.value->>'number' having count(*)>1)
 then raise exception 'Numero di maglia già assegnato nel gruppo.'; end if;
 return new;
end;
$$;
revoke all on function spogliatoio.verifica_rosa() from public,anon,authenticated;
create trigger numeri_rosa before insert or update of data,settings on spogliatoio.club for each row execute function spogliatoio.verifica_rosa();
-- Impostazioni iniziali dalla gara attiva. Il successivo cambio di campo resta indipendente.
update spogliatoio.club set settings=jsonb_build_object('name',coalesce(nullif(trim(current_setting('undicesimo.nome_gruppo',true)),''),'Il mio gruppo'),'place',coalesce(data->'matches'->(data->>'active')->>'place',''),
 'time',coalesce(data->'matches'->(data->>'active')->>'time','20:00'),'day',3) where id=1;

create or replace function spogliatoio.enroll_in(gid int,alias text, player_id text)
returns void language plpgsql set search_path = '' as $$
declare
 account uuid;
 marker text;
 c spogliatoio.club%rowtype;
begin
 select id,encode(sha256(convert_to(encrypted_password,'UTF8')),'hex') into strict account,marker from auth.users
 where lower(email)=lower(alias)||'@undicesimo.invalid' and email_confirmed_at is not null
 and coalesce(encrypted_password,'')<>'' and deleted_at is null;
 select * into strict c from spogliatoio.club where id=gid for update;
 if player_id is null or exists(select 1 from spogliatoio.activation where uid=account)
 then raise exception 'Usare un nuovo account giocatore. Per utenti esistenti usare Account e Gruppi.'; end if;
 if c.members ? account::text or account=c.owner_uid then
  raise exception 'Account già associato';
 end if;
  if not coalesce(c.data->'players' ? player_id,false) or exists (
   select 1 from jsonb_each_text(c.members) where value=player_id
  ) then raise exception 'Scheda non disponibile'; end if;
  update spogliatoio.club set members=members||jsonb_build_object(account::text,player_id),revision=revision+1 where id=gid;
 insert into spogliatoio.activation values(account,marker);
end;
$$;

create or replace function spogliatoio.voto_gruppo(gid int, gara_id text, azione text default 'leggi', scheda jsonb default '{}')
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 c spogliatoio.club%rowtype;
 urna spogliatoio.urne%rowtype;
 sessione jsonb;
 master boolean;
 io text;
 g jsonb;
 squadre jsonb;
 elenco jsonb;
 attivi int;
 num int;
 voce text;
 lato text;
 scelta text;
 valore jsonb;
 premi jsonb := '{}';
 vincitore text;
 voto boolean := false;
begin
 -- Stesso controllo di attivazione del gruppo, senza fidarsi di ID forniti dal client.
 select * into strict c from spogliatoio.club where id=gid for update;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 if sessione->>'gate' is not null then raise exception 'Accesso non attivo'; end if;
 master:=coalesce((sessione->>'admin')::boolean,false);
 io:=sessione->>'me';
 g:=c.data->'matches'->gara_id;
 if g is null or not (g @> '{"done":true,"scoring":6,"surveyEnabled":true}')
    or jsonb_array_length(g->'a') is distinct from 5 or jsonb_array_length(g->'b') is distinct from 5
 then raise exception 'Sondaggio non disponibile'; end if;
 squadre:=jsonb_build_object('a',g->'a','b',g->'b');
 elenco:=(g->'a')||(g->'b');
 if (select count(distinct id) from jsonb_array_elements_text(elenco) p(id)
     where c.data->'players' ? id)<>10 or (not master and (io is null or not (elenco ? io)))
 then raise exception 'Solo per i partecipanti'; end if;
 if not master and azione not in ('leggi','vota') then raise exception 'Riservato al master'; end if;

 select count(distinct m.pid) into attivi
 from jsonb_each_text(c.members) m(uid,pid)
 join auth.users u on u.id::text=m.uid
 join spogliatoio.activation a on a.uid=u.id
 where elenco ? m.pid and u.id<>c.owner_uid and u.deleted_at is null
 and coalesce(u.encrypted_password,'')<>'' and (u.banned_until is null or u.banned_until<=now())
 and a.initial_marker<>encode(sha256(convert_to(u.encrypted_password,'UTF8')),'hex');

 select * into urna from spogliatoio.urne where club_id=gid and gara=gara_id;
 if urna.gara is not null and (urna.squadre<>squadre or urna.fase is distinct from g#>>'{poll,phase}')
 then raise exception 'Verificare il referto prima di proseguire'; end if;

 if azione='apri' then
  if attivi<5 then raise exception 'Servono almeno 5 giocatori attivi su 10'; end if;
  if urna.gara is not null or g ? 'poll' then raise exception 'Sondaggio già aperto'; end if;
  insert into spogliatoio.urne(club_id,gara,squadre,fase) values(gid,gara_id,squadre,'open') returning * into urna;
 elsif azione='vota' then
  if master or urna.fase is distinct from 'open' or urna.votanti ? io
  then raise exception 'Voto già inviato o non disponibile'; end if;
  if jsonb_typeof(scheda) is distinct from 'object' then raise exception 'Scheda non valida'; end if;
  for voce,valore in select key,value from jsonb_each(scheda) loop
   if voce !~ '^(mvp|defence|attack|playmaker|keeper)-(a|b)$'
      or jsonb_typeof(valore)<>'string' then raise exception 'Voce non valida'; end if;
   scelta:=valore#>>'{}';
   if scelta='' then continue; end if;
   lato:=right(voce,1);
   if scelta=io or not (g->lato ? scelta) then raise exception 'Scelta non valida'; end if;
   num:=coalesce((urna.conteggi #>> array[voce,scelta])::int,0);
   urna.conteggi:=urna.conteggi||jsonb_build_object(voce,
      coalesce(urna.conteggi->voce,'{}')||jsonb_build_object(scelta,num+1));
   voto:=true;
  end loop;
  if not voto then raise exception 'Scegli almeno un giocatore'; end if;
  update spogliatoio.urne set conteggi=urna.conteggi,votanti=urna.votanti||jsonb_build_object(io,true)
    where club_id=gid and gara=gara_id returning * into urna;
 elsif azione='chiudi' then
  if urna.fase is distinct from 'open' or urna.votanti='{}' then raise exception 'Nessun voto o sondaggio chiuso'; end if;
  for voce,valore in select key,value from jsonb_each(urna.conteggi) loop
   select case when count(*)=1 then min(key) end into vincitore
    from jsonb_each_text(valore) where value::int=(select max(value::int) from jsonb_each_text(valore));
   if vincitore is not null then premi:=premi||jsonb_build_object(voce,vincitore); end if;
  end loop;
  update spogliatoio.urne set fase='closed',conteggi='{}',votanti='{}' where club_id=gid and gara=gara_id returning * into urna;
 elsif azione in ('assegna','salta') then
  if urna.fase is distinct from 'closed' then raise exception 'Decisione non disponibile'; end if;
  premi:=g#>'{poll,awards}';
  update spogliatoio.urne set fase=case when azione='assegna' then 'applied' else 'skipped' end
   where club_id=gid and gara=gara_id returning * into urna;
 elsif azione is distinct from 'leggi' then raise exception 'Operazione non valida';
 end if;

 if azione in ('apri','chiudi','assegna','salta') then
  update spogliatoio.club set revision=revision+1,
   data=jsonb_set(data,array['matches',gara_id,'poll'],jsonb_build_object('phase',urna.fase,'awards',premi))
   where id=gid;
 end if;
 return jsonb_build_object('phase',coalesce(urna.fase,'ready'),'voted',coalesce(urna.votanti ? io,false))
   ||case when master then jsonb_build_object('active',attivi,'submitted',
       (select count(*) from jsonb_object_keys(urna.votanti))) else '{}'::jsonb end;
end;
$$;

create or replace function spogliatoio.polso_gruppo(gid int,operazione text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
 chiave text;
begin
 if (public.calcetto('read',jsonb_build_object('_club',gid))->>'admin') is distinct from 'true' then
  raise exception 'Riservato al master';
 end if;
 if operazione='stato' then
  return jsonb_build_object('attivo',exists(select 1 from spogliatoio.polso where id=gid and owner_uid=auth.uid()));
 elsif operazione='crea' then
  chiave:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into spogliatoio.polso values(gid,auth.uid(),sha256(convert_to(chiave,'UTF8')))
  on conflict (id) do update set owner_uid=excluded.owner_uid,impronta=excluded.impronta;
  return jsonb_build_object('chiave',chiave);
 elsif operazione='revoca' then
  delete from spogliatoio.polso where id=gid;
  return jsonb_build_object('attivo',false);
 end if;
 raise exception 'Operazione non valida';
end;
$$;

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
 lock_reason text;
 profile jsonb;
 game jsonb;
 totals jsonb;
 aa jsonb:=payload->'a';
 bb jsonb:=payload->'b';
 pairs jsonb:=payload->'pairs';
 names jsonb;
 replies jsonb;
 imported boolean;
 gid int:=coalesce((payload->>'_club')::int,1);
 settings jsonb;
 destination spogliatoio.club%rowtype;
 account text;
 target int;
 new_pid text;
 visible jsonb;
begin
 if u is null then raise exception 'Accesso richiesto'; end if;
 -- Le letture iniziali senza gruppo scelgono la prima iscrizione valida.
 if action='read' and not (payload ? '_club') then
  select coalesce(min(id),1) into gid from spogliatoio.club where owner_uid=auth.uid() or members ? u;
 end if;
 payload:=payload-'_club';
 if action='read' then
  select * into c from spogliatoio.club where id=gid;
 else
  select * into c from spogliatoio.club where id=gid for update;
 end if;
 admin:=coalesce(u=c.owner_uid::text,false);
 me:=case when not admin then c.members->>u end;
 -- Blocco applicato a ogni operazione, compresa la lettura del master.
 select case when a.initial_marker=encode(sha256(convert_to(au.encrypted_password,'UTF8')),'hex') then 'password' else 'ready' end
 into lock_reason from spogliatoio.activation a join auth.users au on au.id=a.uid
 where au.id=auth.uid() and au.deleted_at is null and coalesce(au.encrypted_password,'')<>''
 and (au.banned_until is null or au.banned_until<=now());
 if lock_reason is null or (not admin and (me is null or not coalesce(c.data->'players' ? me,false))) then
  lock_reason:='blocked';
 end if;
 if lock_reason<>'ready' then
  if action='read' then
   return jsonb_build_object('gate',lock_reason,'admin',false,'me',null,'data','{}'::jsonb,'responses','{}'::jsonb);
  end if;
  raise exception 'Accesso non attivo';
 end if;
 game:=c.data->'matches'->mid;
 if action='read' then
  select coalesce(jsonb_object_agg(key,value-'weight'-'height'-'quality'),'{}'::jsonb)
   into visible from jsonb_each(c.data->'players');
  return jsonb_build_object('gate',null,'uid',u,'admin',admin,'me',me,'data',jsonb_set(c.data,'{players}',visible),
    'club',gid,'settings',c.settings,'clubs',(select jsonb_agg(jsonb_build_object('id',id,'name',club.settings->>'name') order by id)
      from spogliatoio.club where owner_uid=auth.uid() or members ? u),
    'revision',c.revision,'responses',c.responses)
    || case when admin then jsonb_build_object('teamRules',c.team_rules,'linked',
      (select coalesce(jsonb_agg(value),'[]'::jsonb) from jsonb_each_text(c.members))) else '{}'::jsonb end;
 elsif action='poll' then
  return spogliatoio.voto_gruppo(gid,mid,payload->>'operation',payload->'ballot');
 elsif action='watch' and admin then
  return spogliatoio.polso_gruppo(gid,payload->>'operation');
 elsif action in ('club-new','club-edit') and admin then
  settings:=payload->'settings';
  if jsonb_typeof(settings) is distinct from 'object' or settings-'name'-'place'-'time'-'day'<>'{}'::jsonb
    or jsonb_typeof(settings->'name') is distinct from 'string' or length(trim(settings->>'name')) not between 1 and 36
    or jsonb_typeof(settings->'place') is distinct from 'string' or length(trim(settings->>'place')) not between 1 and 80
    or jsonb_typeof(settings->'time') is distinct from 'string' or settings->>'time' !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    or jsonb_typeof(settings->'day') is distinct from 'number' or settings->>'day' !~ '^[0-6]$'
  then raise exception 'Controlla nome, campo, giorno e orario.'; end if;
  if action='club-new' then
   insert into spogliatoio.club(id,owner_uid,settings,data)
   values(nextval('spogliatoio.club_seq'),auth.uid(),settings,'{"players":{},"matches":{}}') returning id into target;
   return to_jsonb(target);
  end if;
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Gruppo cambiato, riapri le impostazioni.'; end if;
  update spogliatoio.club set settings=payload->'settings',revision=revision+1 where id=gid;
 elsif action='club-add' and admin then
  -- Solo il master comune può assegnare un account. Il client non riceve gli UID.
  target:=(payload->>'target')::int;
  select key into account from jsonb_each_text(c.members) where value=pid;
  if account is null or target=gid or not coalesce(c.data->'players' ? pid,false)
   then raise exception 'Seleziona un giocatore collegato e un altro gruppo.'; end if;
  select * into destination from spogliatoio.club where id=target and owner_uid=auth.uid() for update nowait;
  if not found then raise exception 'Gruppo non disponibile.'; end if;
  if destination.members ? account then raise exception 'Giocatore già nel gruppo.'; end if;
  new_pid:=gen_random_uuid()::text;
  profile:=jsonb_build_object('name',c.data->'players'->pid->>'name','base',50,'role','Da definire','number',null,'look',2);
  update spogliatoio.club set members=members||jsonb_build_object(account,new_pid),
   data=jsonb_set(data,array['players',new_pid],profile),revision=revision+1 where id=target;
 elsif action='profile' and me is not null then
  if payload is null or jsonb_typeof(payload)<>'object' or payload-'face'-'nickname'-'bio'-'number'-'role'-'age'<>'{}'::jsonb
    or (payload ? 'nickname' and (jsonb_typeof(payload->'nickname')<>'string' or length(payload->>'nickname')>18))
    or (payload ? 'bio' and (jsonb_typeof(payload->'bio')<>'string' or length(payload->>'bio')>160))
    or (payload ? 'face' and jsonb_typeof(payload->'face') not in ('object','null'))
    or length(payload::text)>2500 then raise exception 'Profilo non valido'; end if;
  if exists (
    select 1 from jsonb_each(case when jsonb_typeof(payload->'face')='object' then payload->'face' else '{}'::jsonb end) f
    where jsonb_typeof(f.value)<>'number' or f.value::text !~ '^[0-9]{1,2}$' or f.key !~ '^[a-z]{2,16}$'
   ) then raise exception 'Avatar non valido'; end if;
  profile:=(c.data->'players'->me)||payload;
  if profile->'face'='null'::jsonb then profile:=profile-'face'; end if;
  update spogliatoio.club set data=jsonb_set(data,array['players',me],profile),revision=revision+1 where id=gid;
 elsif action='save' and admin and jsonb_typeof(payload->'data')='object' then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  -- Anche i client precedenti usano save per modificare le squadre.
  -- Un aggiornamento estraneo alle formazioni non invalida le gare già salvate.
  mid:=payload->'data'->>'active';
  game:=payload->'data'->'matches'->mid;
  if game is not null and (game->'a' is distinct from c.data->'matches'->mid->'a'
     or game->'b' is distinct from c.data->'matches'->mid->'b'
     or mid is distinct from c.data->>'active') and not (game ? 'done')
     and exists (select 1 from jsonb_array_elements(c.team_rules) p(pair)
      where (game->'a' ? (pair->>0) and game->'a' ? (pair->>1))
         or (game->'b' ? (pair->>0) and game->'b' ? (pair->>1)))
   then raise exception 'La formazione viola una regola di incompatibilità'; end if;
  -- Conserva i vecchi campi esclusi dalla vista anche durante i salvataggi del master.
  select coalesce(jsonb_object_agg(p.key,(p.value-'height'-'weight'-'quality') ||
    (select coalesce(jsonb_object_agg(k,v),'{}'::jsonb) from jsonb_each(c.data->'players'->p.key) h(k,v)
     where k in ('height','weight','quality'))),'{}'::jsonb)
  into visible from jsonb_each(payload->'data'->'players') p;
  update spogliatoio.club set data=jsonb_set(payload->'data','{players}',visible),revision=revision+1 where id=gid;
 elsif action='team-rules' and admin then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  if jsonb_typeof(pairs) is distinct from 'array' or jsonb_array_length(pairs)>200 then raise exception 'Regole non valide'; end if;
  if exists (select 1 from jsonb_array_elements(pairs) p(pair)
   where case when jsonb_typeof(pair)<>'array' then true else
    jsonb_array_length(pair)<>2 or jsonb_typeof(pair->0)<>'string' or jsonb_typeof(pair->1)<>'string'
    or pair->>0=pair->>1 or not (c.data->'players' ? (pair->>0)) or not (c.data->'players' ? (pair->>1)) end)
   then raise exception 'Regole non valide'; end if;
  update spogliatoio.club set team_rules=pairs,revision=revision+1 where id=gid;
 elsif action='lineup' and admin and mid=c.data->>'active' and game is not null and not (game ? 'done') then
  if (payload->>'revision')::bigint is distinct from c.revision then raise exception 'Dati cambiati, riprova'; end if;
  if jsonb_typeof(aa) is distinct from 'array' or jsonb_typeof(bb) is distinct from 'array'
   or jsonb_typeof(payload->'imported') is distinct from 'boolean' then raise exception 'Formazione non valida'; end if;
  imported:=(payload->>'imported')::boolean;
  names:=aa||bb;
  if jsonb_array_length(aa)<>jsonb_array_length(bb) or jsonb_array_length(names) not between 4 and 16
   or jsonb_array_length(names)>coalesce((game->>'size')::int,0)
   or (imported and jsonb_array_length(names)<>(game->>'size')::int)
   or (select count(distinct value) from jsonb_array_elements(names))<>jsonb_array_length(names)
   or exists (select 1 from jsonb_array_elements(names) p(value)
    where jsonb_typeof(value)<>'string' or not (c.data->'players' ? (value#>>'{}')))
   then raise exception 'Formazione non valida'; end if;
  if exists (select 1 from jsonb_array_elements(c.team_rules) p(pair)
    where (aa ? (pair->>0) and aa ? (pair->>1)) or (bb ? (pair->>0) and bb ? (pair->>1)))
   then raise exception 'La formazione viola una regola di incompatibilità'; end if;
  replies:=coalesce(c.responses->mid,'{}'::jsonb);
  if imported then
   select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into replies from jsonb_each(replies) where value<>'"yes"'::jsonb;
   replies:=replies||(select jsonb_object_agg(id,'yes') from jsonb_array_elements_text(names) p(id));
  elsif exists(select 1 from jsonb_each_text(replies) p(key,value) where value='yes' and not(names ? key))
   or exists(select 1 from jsonb_array_elements_text(names) p(id) where replies->>id is distinct from 'yes')
   then raise exception 'Presenze cambiate, riprova'; end if;
  update spogliatoio.club
  set data=jsonb_set(data,array['matches',mid],game||jsonb_build_object('a',aa,'b',bb,'official',true)),
      responses=c.responses||jsonb_build_object(mid,replies),revision=revision+1 where id=gid;
 elsif action='reply' and (admin or me=pid) and c.data->'players' ? pid
  and mid=c.data->>'active' and not (game ? 'done') and val in ('yes','no') then
  update spogliatoio.club set responses=responses||jsonb_build_object(mid,coalesce(responses->mid,'{}')||jsonb_build_object(pid,val)),revision=revision+1 where id=gid;
 elsif gid=1 and action='vote' and game->>'done'='true' and not (game ? 'tally')
   and game->'eligible' ? me and game->'eligible' ? val and val<>me then
  insert into spogliatoio.voted values(mid,me) on conflict do nothing;
  if not found then raise exception 'Hai già votato'; end if;
  insert into spogliatoio.counts values(mid,val,1)
    on conflict(match_id,candidate) do update set total=spogliatoio.counts.total+1;
 elsif gid=1 and action='close' and admin and game->>'done'='true' and not (game ? 'tally') then
  select jsonb_object_agg(k,coalesce(total,0)) into totals from jsonb_object_keys(game->'eligible') k
    left join spogliatoio.counts on candidate=k and match_id=mid;
  update spogliatoio.club set data=jsonb_set(data,array['matches',mid,'tally'],totals),revision=revision+1 where id=gid;
 else raise exception 'Operazione non consentita'; end if;
 return 'true'::jsonb;
end;
$$;

revoke all on function spogliatoio.enroll_in(int,text,text),spogliatoio.voto_gruppo(int,text,text,jsonb),
 spogliatoio.polso_gruppo(int,text) from public,anon,authenticated;

-- Compatibilità per gli URL e i client del primo gruppo.
create or replace function public.sondaggio(gara_id text, azione text default 'leggi', scheda jsonb default '{}')
returns jsonb language sql security definer set search_path='' as $$
 select spogliatoio.voto_gruppo(1,gara_id,azione,scheda)
$$;
create or replace function public.gestisci_polso(operazione text)
returns jsonb language sql security definer set search_path='' as $$
 select spogliatoio.polso_gruppo(1,operazione)
$$;
revoke all on function public.calcetto(text,jsonb), public.sondaggio(text,text,jsonb), public.gestisci_polso(text) from public,anon;
grant execute on function public.calcetto(text,jsonb), public.sondaggio(text,text,jsonb), public.gestisci_polso(text) to authenticated;
notify pgrst,'reload schema';
commit;
