-- Eseguire tutto il blocco insieme nel SQL Editor. Solo lettura.
begin read only;
do $check$
declare
 esito text := 'Configurare';
 master boolean := false;
 giocatori integer := 0;
 pieno boolean;
 pronta boolean;
begin
 if to_regclass('spogliatoio.club') is not null then
  select owner_uid is not null,
         (select count(*) from jsonb_object_keys(members)),
         data<>'{}'::jsonb or responses<>'{}'::jsonb or requests<>'{}'::jsonb,
         coalesce(data->'players' ? 'p0',false)
    into master,giocatori,pieno,pronta from spogliatoio.club where id=1;
  if pieno or master or giocatori>0 then
   esito := 'Controllare';
   if pronta and to_regclass('spogliatoio.activation') is not null
      and to_regprocedure('spogliatoio.enroll(text,text)') is not null
      and to_regprocedure('public.calcetto(text,jsonb)') is not null then
    if not exists(
      select 1 from spogliatoio.club c
      where (c.owner_uid is not null and not exists(select 1 from spogliatoio.activation where uid=c.owner_uid))
       or exists(select 1 from jsonb_object_keys(c.members) as m(k)
                 where not exists(select 1 from spogliatoio.activation a where a.uid::text=m.k))
    ) then esito:='Pronto'; end if;
   end if;
  end if;
 end if;
 perform set_config('undicesimo.verifica',jsonb_build_object('esito',esito,
  'master',coalesce(master,false),'giocatori',coalesce(giocatori,0))::text,true);
end;
$check$;
select info->>'esito' as esito, info->>'master' as master_presente,
       info->>'giocatori' as giocatori_collegati
from (select current_setting('undicesimo.verifica')::jsonb as info) v;
commit;
