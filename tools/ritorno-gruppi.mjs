// Genera l'annullamento dai tre file di base versionati. Mai eseguirlo dopo l'uso dei nuovi profili.
import {readFileSync} from 'node:fs'
const previous=(file,name)=>{
 const sql=readFileSync(file,'utf8')
 const start=sql.indexOf('create or replace function public.'+name+'(')
 const end=sql.indexOf('$$;',start)
 if(start<0||end<0)throw Error('Funzione originale mancante')
 return sql.slice(start,end+3)
}
export const rollback=`begin;
set local lock_timeout='4s';
lock table spogliatoio.club in access exclusive mode;
do $guard$
begin
 if exists(select from spogliatoio.club where id<>1) or exists(select from spogliatoio.polso where id<>1)
 or exists(select from spogliatoio.urne where club_id<>1)
 or exists(select from spogliatoio.club, lateral jsonb_each(data->'players') as p where p.value ? 'age')
 then raise exception 'Gruppi o profili già in uso. Conservare lo schema e correggere in avanti.'; end if;
end $guard$;
${previous('supabase.sql','calcetto')}
${previous('sondaggio.sql','sondaggio')}
${previous('polso.sql','gestisci_polso')}
drop function spogliatoio.enroll_in(int,text,text),spogliatoio.polso_gruppo(int,text),spogliatoio.voto_gruppo(int,text,text,jsonb);
drop trigger numeri_rosa on spogliatoio.club;
drop function spogliatoio.verifica_rosa();
drop index spogliatoio.club_nome;
alter table spogliatoio.club drop column settings, add constraint club_id_check check(id=1);
alter table spogliatoio.polso add constraint polso_id_check check(id=1);
alter table spogliatoio.urne drop constraint urne_pkey, drop column club_id, add primary key(gara);
drop sequence spogliatoio.club_seq;
notify pgrst,'reload schema';
commit;`
if(process.argv[1]?.endsWith('/ritorno-gruppi.mjs'))console.log(rollback)
