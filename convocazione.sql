-- Richiede gruppi.sql. Nessuna riscrittura di gare o risposte esistenti.
begin;
create function public.convocazione(gid integer, mid text, richiesta jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 c spogliatoio.club%rowtype;
 sessione jsonb;
 g jsonb;
 replies jsonb;
 pid text:=richiesta->>'pid';
 risposta text:=richiesta->>'value';
 azione text:=richiesta->>'action';
 riserve jsonb;
 titolari jsonb;
 uscente text:=richiesta->>'outgoing';
 origine text:=richiesta->>'origin';
 n int;
begin
 if auth.uid() is null then raise exception 'Accesso richiesto'; end if;
 select * into strict c from spogliatoio.club where id=gid for update;
 sessione:=public.calcetto('read',jsonb_build_object('_club',gid));
 g:=c.data->'matches'->mid;
 if sessione->>'gate' is not null or mid is distinct from c.data->>'active' or g is null or g ? 'done'
 then raise exception 'Partita non disponibile.'; end if;
 replies:=coalesce(c.responses->mid,'{}'::jsonb);
 riserve:=coalesce(g->'bench','[]'::jsonb);
 if azione='reply' then
  if (sessione->>'admin' is distinct from 'true' and pid is distinct from sessione->>'me')
    or pid is null or not (c.data->'players' ? pid) or risposta is null or risposta not in ('yes','no')
  then raise exception 'Risposta non consentita.'; end if;
  select count(*) into n from jsonb_each_text(replies) where value='yes' and c.data->'players' ? key;
  if risposta='yes' and replies->>pid is distinct from 'yes'
     and (n>=(g->>'size')::int or jsonb_array_length(riserve)>0) then
   if not (riserve ? pid) then riserve:=riserve||jsonb_build_array(pid); end if;
   replies:=replies-pid;
   risposta:='bench';
  else
   riserve:=riserve-pid;
   replies:=replies||jsonb_build_object(pid,risposta);
  end if;
  update spogliatoio.club set responses=responses||jsonb_build_object(mid,replies),
    data=jsonb_set(data,array['matches',mid,'bench'],riserve),revision=revision+1 where id=gid;
  return to_jsonb(risposta);
 end if;
 if azione is distinct from 'lineup' or sessione->>'admin' is distinct from 'true'
   or origine is null or origine not in ('suggested','changed','unknown')
 then raise exception 'Operazione non consentita.'; end if;
 riserve:=richiesta->'bench';
 titolari:=(richiesta->'a')||(richiesta->'b');
 if jsonb_typeof(riserve) is distinct from 'array' or jsonb_array_length(riserve)>100
    or (select count(distinct value) from jsonb_array_elements_text(riserve))<>jsonb_array_length(riserve)
    or exists(select from jsonb_array_elements(riserve) r where jsonb_typeof(r.value)<>'string'
      or not(c.data->'players' ? (r.value#>>'{}')) or titolari ? (r.value#>>'{}'))
 then raise exception 'Controlla la lista delle riserve.'; end if;
 if uscente is not null and (not (((g->'a')||(g->'b')) ? uscente) or titolari ? uscente or riserve ? uscente)
 then raise exception 'Controlla il cambio.'; end if;
 -- Riusa autorizzazioni, revisione, capienza, duplicati e incompatibilità della PR 22.
 perform public.calcetto('lineup',richiesta||jsonb_build_object('mid',mid,'_club',gid));
 select responses->mid into replies from spogliatoio.club where id=gid;
 select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into replies from jsonb_each(replies)
 where not (riserve ? key);
 if uscente is not null then replies:=replies||jsonb_build_object(uscente,'no'); end if;
 update spogliatoio.club set responses=responses||jsonb_build_object(mid,replies),
   data=jsonb_set(data,array['matches',mid],data->'matches'->mid||jsonb_build_object('bench',riserve,'origin',origine))
   where id=gid;
 return 'true'::jsonb;
end;
$$;
revoke all on function public.convocazione(integer,text,jsonb) from public,anon,authenticated;
grant execute on function public.convocazione(integer,text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
