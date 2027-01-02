// L'identità Supabase è separata dal nome stampato sulla figurina.
export function loginId(value){
 const name=value.trim().toLowerCase()
 if(!/^[a-z0-9][a-z0-9_.-]{1,30}[a-z0-9]$/.test(name)||name.includes('..')||!/[a-z]/.test(name)){
  throw Error('Usa da 3 a 32 caratteri, almeno una lettera, solo lettere senza accenti, numeri e separatori interni (. - _).')
 }
 return name+'@undicesimo.invalid'
}

export function firstPassword(username,prefix){
 const name=loginId(username).split('@')[0]
 if(!prefix)throw Error('Inserisci il prefisso concordato.')
 return prefix+2*name.replace(/[^a-z]/g,'').length
}

export function inviteToken(){
 return hex(crypto.getRandomValues(new Uint8Array(32)))
}
function hex(bytes){
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
}
export async function invitePassword(token,username,temporary){
 if(!/^[0-9a-f]{64}$/.test(token))throw Error('Link di attivazione incompleto.')
 const data=new TextEncoder().encode([token,loginId(username),temporary].join(':'))
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',data)))
}
// Solo per la scelta di una nuova password. Gli inviti e le credenziali esistenti restano validi.
export const passwordMinLength=6
export const passwordHint=`Almeno ${passwordMinLength} caratteri, un numero, una maiuscola e un simbolo o segno di punteggiatura.`
export function passwordChecks(value){
 return [
  [`Almeno ${passwordMinLength} caratteri`,[...value].length>=passwordMinLength],
  ['Almeno un numero',/[0-9]/.test(value)],
  ['Almeno una lettera maiuscola',/\p{Lu}/u.test(value)],
  ['Un simbolo o segno di punteggiatura (anche _ € .)',/[\p{P}\p{S}]/u.test(value)]
 ]
}
export function checkPassword(password,confirm){
 if(new TextEncoder().encode(password).length>72)throw Error('Password troppo lunga. Usa al massimo 72 byte.')
 const missing=passwordChecks(password).find(([,valid])=>!valid)
 if(missing)throw Error(missing[0]+'.')
 if(password!==confirm)throw Error('Le password non coincidono.')
}
