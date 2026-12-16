const paths={
 medal:'M5 9a7 7 0 1 0 14 0a7 7 0 1 0-14 0 M8 15l-2 7 6-3 6 3-2-7 M12 6v6M9 9h6',
 home:'M3 10l9-7 9 7v10H15v-7H9v7H3z',
 people:'M16 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2 M13 7a4 4 0 11-8 0 4 4 0 118 0 M17 4q6 3 0 7M18 14q5 1 4 7',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4M16 3v4',
 cup:'M7 3h10v6a5 5 0 01-10 0zM7 5H3q0 6 5 6M17 5h4q0 6-5 6M12 14v6m-5 1h10',
 down:'M6 9l6 6 6-6',clock:'M21 12a9 9 0 11-18 0 9 9 0 1118 0M12 7v5l3 2',
 pin:'M19 10q0 5-7 12Q5 15 5 10a7 7 0 1114 0 M14.5 10a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0',
 check:'M4 12l5 5L20 6',x:'M6 6l12 12M18 6L6 18',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
 whatsapp:'M3 21l1.5-5A9 9 0 1 1 8 20L3 21ZM8 8q-1 3 3 6t5 1l-2-1M8 8l1 2',
 shuffle:'M3 6h2c6 0 8 12 14 12h2l-3-3m3 3-3 3M3 18h2q2 0 5-3M14 9q2-3 5-3h2l-3-3m3 3-3 3',
 pitch:'M2 5h20v14H2zM12 5v14M2 9h3v6H2M22 9h-3v6h3M15 12a3 3 0 11-6 0 3 3 0 116 0',
 plus:'M12 4v16M4 12h16',right:'M9 6l6 6-6 6',link:'M10 14l4-4M7 11l-2 2a4 4 0 006 6l2-2M11 7l2-2a4 4 0 016 6l-2 2',
 shirt:'M8 3Q12 8 16 3L22 6L20 11L17 10V21H7V10L4 11L2 6Z'
}
export const icon=(name,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const cuts=[
 'M12 23Q5 14 13 10Q11 2 23 5Q39 0 39 13L37 24L33 14Q23 19 16 15Z',
 'M12 23Q5 6 23 6Q39 4 38 23L34 16L26 13L16 16Z',
 'M12 24Q4 19 10 14Q6 6 15 7Q16 0 23 5Q29 0 33 6Q44 5 39 15Q43 21 37 23L34 15Q23 18 15 15Z',
 'M12 24Q8 11 15 8Q28 2 35 9Q40 13 37 23L34 14Q28 10 16 14Z',
 'M12 22L10 11L16 13L14 5L22 8L24 2L29 7L35 4L34 11L40 9L37 22L34 16L28 14L21 16L15 14Z',
 'M12 23Q6 18 12 11Q16 4 28 6Q41 7 38 23L34 15L25 12L19 17L20 13L14 19ZM18 8Q15 1 24 1Q35 1 32 9Z',
 'M12 22Q7 6 25 6Q41 6 38 22L35 14Q19 13 13 17Z',
 '',
 'M12 23L12 11L17 11L20 3L25 1L29 3L33 11L38 11V23L34 16L25 13L16 16Z',
 'M12 23Q5 16 13 9L22 7Q41 2 38 22L33 14Q24 18 20 23L21 16L15 19Z'
]
const beards=[
 '',
 'M12 21L17 29Q25 26 33 29L38 21Q38 39 25 39Q12 39 12 21',
 'M12 22L17 30Q25 37 33 30L38 22Q38 38 25 38Q12 38 12 22',
 'M17 31Q20 26 25 28Q30 26 33 31L25 29Z',
 'M19 30Q25 25 31 30L29 37L25 40L21 37Z',
 'M25 28Q21 27 18 29Q14 31 13 27Q11 35 21 32L25 30L29 32Q39 35 37 27Q36 31 32 29Q29 27 25 28Z'
]
// Accessori e dettagli sono disegnati una volta sola per entrambe le taglie.
const hats=[
 '',
 `<path fill="#de3038" d="M37 13Q46 6 49 12L40 16Q47 16 48 24Q39 23 36 17Z"/>
 <path fill="#ee3842" d="M10 12Q25 9 40 12L39 18Q25 15 11 18Z"/>
 <path fill="#fff3de" d="M21 14l2-1 2 1-2 1zm5 0 2-1 2 1-2 1z"/>
 <circle fill="#cd2131" cx="39" cy="15" r="2.7"/>`,
 `<path fill="#fff" d="M10 12Q25 9 40 12L39 17Q25 15 11 17Z"/>
 <path fill="#009667" d="M10 12Q15 11 20 11V16L11 17Z"/>
 <path fill="#ec3c35" d="M30 11Q35 11 40 12L39 17L30 16Z"/>`,
 `<path d="M12 3L19 8L25 1L31 8L38 3L35 14H15Z" fill="#ffce39" stroke="#c57e11" stroke-linejoin="round"/>
 <path d="M15 12H35" stroke="#fff4b6" stroke-width="1.5"/>
 <path fill="#e42f48" d="M25 5l2 3-2 3-2-3Z"/>`,
 `<path d="M10 14Q10 3 22 2Q36 1 39 15Z" fill="#6d4ad4"/>
 <path d="M11 12Q29 9 45 15Q46 19 39 18L11 15Z" fill="#312466"/>
 <path d="M22 6v4m3-4v4" stroke="#fff4ae" stroke-width="1.8"/>`,
 `<ellipse cx="25" cy="5" rx="14" ry="3.3" stroke="#e59d22" fill="none" stroke-width="2.8"/>
 <ellipse cx="25" cy="4.6" rx="14" ry="3.3" stroke="#fffab4" fill="none" stroke-width="1.5"/>`,
 `<path d="M12 14Q3 10 8 3Q9 9 18 9M38 14Q47 10 42 3Q41 9 32 9" fill="#fc4343" stroke="#a51a25" stroke-linejoin="round"/>`
]
function eyewear(index){
 if(index===1||index===2)return `<g fill="none" stroke="#25232a" stroke-width="1.15"><path d="M11 21h3M23 22q2-2 4 0M36 21h3"/>${[14,27].map(x=>`<rect x="${x}" y="18.8" width="9" height="7" rx="${index===1?4:1.6}"/>`).join('')}</g>`
 if(index===3)return `<path fill="#161925" d="M10 19H40V22H38V24H36V26H29V24H27V21H23V24H21V26H14V24H12V22H10Z"/>
 <path fill="none" stroke="white" stroke-width="1.4" d="M13 20l4 4m0-4 3 3m9-3 4 4m0-4 3 3"/>`
 if(index===4)return `<path fill="#1e2430" d="M12 16L38 22V24L12 18Z"/><circle cx="31" cy="22" r="5" fill="#1e2430"/><path d="M29 20l4 4m0-4-4 4" stroke="#faf7e1" stroke-width="1.1"/>`
 if(index===5)return `<g fill="#e62c59" stroke="#9e1644" stroke-width=".6"><path d="M12 21H38"/>${[19,31].map(x=>`<path d="M${x} 27c-11-7-3-11 0-7c3-4 11 0 0 7"/>`).join('')}</g>`
 return ''
}
const mouths=[
 '<path fill="white" d="M21 30h8q-4 6-8 0"/>',
 '<path d="M21 31q5 3 9-2" stroke="#542519" stroke-linecap="round" stroke-width="1.6" fill="none"/>',
 '<path d="M19 30Q25 33 31 30Q25 41 19 30" fill="#52182b"/><path d="M23 32Q26 31 29 32Q29 39 25 37Q22 36 23 32" fill="#ff7689"/>',
 '<circle cx="29" cy="32" r="7" fill="#ff7ebc" stroke="#db4c91"/><path d="M24 31q1-4 5-4" stroke="#ffdeed" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
 '<rect x="19" y="29" width="12" height="5" rx="2" fill="white"/><path stroke="#b2ccd3" stroke-width=".7" d="M19 31.5h12M23 29v5M27 29v5"/>'
]
const marks={
 freckles:dark=>`<g fill="${dark?'#f7be96':'#793918'}" opacity=".8">${[15,17,19,21,29,31,33,35].map((x,k)=>`<circle cx="${x}" cy="${[25,26.6,25.2,26,26,25.2,26.6,25][k]}" r=".62"/>`).join('')}</g>`,
 mole:()=>'<circle cx="33.5" cy="28" r="1.1" fill="#391d18"/>',
 tape:()=>'<rect x="21" y="24.8" width="8" height="3" rx="1" fill="#fff"/><path stroke="#cebfa8" d="M23 26h1m2 0h1"/>',
 bolt:()=>'<path d="M13 24L18 23L16 26H18L13 31L14 27H12Z" fill="#ffe635" stroke="#a56517" stroke-width=".45"/>',
 earring:()=>'<circle cx="39" cy="27.8" r="2" fill="none" stroke="#ffda40" stroke-width="1.3"/>',
 stripes:()=>'<path d="M30 25l5 1M30 27l5 1" stroke="#1b323c" stroke-width="1.3" stroke-linecap="round"/>'
}
export const markKeys=Object.keys(marks)
function captainBand(portrait){
 return portrait?`<path d="M57 56L68.5 54L70.8 62L59 64Z" fill="#ffdc40" stroke="#ba721c" stroke-width=".6"/>
 <path d="M65 57Q61 56 62 59Q63 62 66 60" fill="none" stroke="#31240c" stroke-width="1.3" stroke-linecap="round"/>`:
 '<path d="M36 43L41 42L44 46L37 48Z" fill="#ffdc40"/>'
}
export const faceOptions={
 cut:['Taglio',['Ciuffo','Riga centrale','Ricci','Corto','A punta','Raccolti','Sfumato','Rasato','Cresta','Frangia']],
 hair:['Capelli',['Bruno','Castano','Nero','Caffè','Ramato','Biondo','Argento'],['#38241b','#74432b','#211d25','#4c3021','#b75a27','#e7b852','#bfc1c6']],
 skin:['Carnagione',['Miele','Chiara','Bronzo','Pesca','Ambra','Scura','Ebano'],['#efaa70','#ffdbb4','#b67244','#f7be96','#d88d58','#895038','#5e3529']],
 beard:['Barba',['Senza barba','Piena','Corta','Baffi','Pizzetto','Manubrio']],
 glasses:['Occhiali',['Nessuno','Tondi','Rettangolari','Pixel','Pirata','A cuore']],
 hat:['In testa',['Niente','Bandana','Fascia Italia','Corona','Cappellino','Aureola','Cornetti']],
 mood:['Espressione',['Sorriso','Occhiolino','Linguaccia','Bolla rosa','Denti stretti']],
 captain:['Sul braccio',['Niente','Capitano']],
 ...Object.fromEntries(Object.entries({freckles:'Lentiggini',mole:'Neo',tape:'Cerotto',bolt:'Fulmine',earring:'Orecchino',stripes:'Strisce'}).map(([field,label])=>[field,[label,['No','Sì']]]))
}
export function faceFor(p){
 const i=p.look||0
 const defaults={cut:i%4,hair:i%5,skin:i%5,beard:i%3===0?1:0}
 for(const [key,[,options]] of Object.entries(faceOptions)){
  const value=p.face?.[key]
  defaults[key]=Number.isInteger(value)&&value>=0&&value<options.length?value:(defaults[key]??0)
 }
 return defaults
}
export function hasAvatar(p){
 return Object.entries(faceOptions).some(([key,[,options]])=>{
  const index=p?.face?.[key]
  return Number.isInteger(index)&&index>=0&&index<options.length
 })
}
function incognito(portrait){
 const head=`<path d="M25 3C14 3 10 11 11 21Q8 21 10 27L13 29Q15 35 19 37V42L25 46L31 42V37Q35 35 37 29L40 27Q42 21 39 21C40 11 36 3 25 3Z" fill="#102738" stroke="#fff9" stroke-width="1"/>
 <path d="M19 16C19 9 31 9 31 16C31 21 25 20 25 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
 <circle cx="25" cy="30" r="2.1" fill="#fff"/>`
 const label='role="img" aria-label="Avatar da creare"'
 if(!portrait)return `<svg class="avatar incognito" viewBox="0 0 50 50" ${label}>
 <rect width="50" height="50" fill="#d2e7df"/>${head}
 <path d="M3 52Q4 44 19 39L25 43L31 39Q46 44 47 52" fill="#102738"/></svg>`
 return `<svg class="portrait incognito" viewBox="0 0 74 66" ${label}>
 <g transform="translate(12 0)">${head}</g>
 <path d="M2 66L7 50Q9 47 13 46L30 40L37 46L44 40L61 46Q65 47 67 50L72 66" fill="#102738" stroke="#fff9" stroke-width="1"/>
 <path d="M10 50L26 44M10 54L26 48M48 44L64 50M48 48L64 54M29 41L37 48L45 41" fill="none" stroke="var(--kit)" stroke-width="2"/>
 <path d="M46 52H54V57L50 60L46 57Z" fill="var(--kit)"/></svg>`
}
export function avatar(p,portrait=false){
 if(!p)return icon('people')
 if(!hasAvatar(p))return incognito(portrait)
 const i=p.look||0,bg=['#ffd68a','#b7dafa','#cdbafb','#b5debe','#ffc2a9','#a4dbdb'][i%6]
 const face=faceFor(p),skin=faceOptions.skin[2][face.skin],hair=faceOptions.hair[2][face.hair]
 const opening=`<svg class="avatar" viewBox="0 0 50 50" role="img" aria-label="Avatar">
 <rect width="50" height="50" fill="${bg}"/>
 <path fill="${['#174f40','#20518c','#fff3d4','#22293a','#bc4020'][i%5]}" d="M5 52Q6 39 25 38Q44 39 45 52"/>
`
 const head=`<g fill="${skin}"><rect x="20" y="29" width="10" height="14" rx="4"/><rect x="12" y="8" width="26" height="30" rx="12"/><rect x="9" y="21" width="32" height="7" rx="3"/></g>
 <path fill="#502116" opacity=".13" d="M12 21Q15 36 29 36Q35 35 38 26Q36 39 25 38Q10 37 12 21"/>
 ${cuts[face.cut]?`<path fill="${hair}" d="${cuts[face.cut]}"/>`:''}
 ${beards[face.beard]?`<path fill="${hair}" d="${beards[face.beard]}"/>`:''}
 <g fill="#291b18"><circle cx="19" cy="22" r="1.6"/>${face.mood===1?'<path d="M29 23q2-3 4 0" fill="none" stroke="#291b18" stroke-linecap="round" stroke-width="1.5"/>':'<circle cx="31" cy="22" r="1.6"/>'}</g>
 <path d="M16 19l5 -1m8 0 5 1" stroke="${hair}" stroke-width="1.6" stroke-linecap="round"/>
 <path d="M25 23l-1 3h2" fill="none" stroke="#632b17" opacity=".3" stroke-linecap="round"/>
 ${markKeys.filter(key=>face[key]).map(key=>marks[key](face.skin>=5)).join('')}
 ${eyewear(face.glasses)}
 ${hats[face.hat]}
 ${mouths[face.mood]}`
 if(!portrait)return opening+head+(face.captain?captainBand(false):'')+'</svg>'
 return `<svg class="portrait" viewBox="0 0 74 66" aria-hidden="true">
 <path fill="var(--kit)" d="M2 66L6 52Q7 48 11 47L29 40H45L63 47Q67 48 68 52L72 66Z"/>
 <path fill="var(--dark)" d="M16 66V46L22 44V66M30 66V43H44V66M52 66V44L58 46V66" opacity=".48"/>
 <path d="M19 66L14 52L13 66M55 66L60 52L61 66" opacity=".16"/>
 <path d="M10 49L28 42M64 49L46 42M9 52L27 45M65 52L47 45" stroke="var(--trim)" stroke-width="1.25"/>
 <path d="M27 41L37 51L47 41" fill="var(--dark)" stroke="var(--trim)" stroke-width="2"/>
 ${face.captain?captainBand(true):''}
 <g transform="translate(12 0)">${head}</g>
 <path d="M32 37Q37 41 42 37V42L37 47L32 42" fill="${skin}"/>
 <path d="M32 37Q37 41 42 37L32 43" opacity=".16"/>
 <path d="M45 52H53V57L49 60L45 57Z" fill="var(--trim)"/>
 <path d="M47 54V57M50 54V57M22 55L28 54L22 57" fill="none" stroke="var(--dark)" stroke-width="1.3"/>
 <path d="M22 55L28 54L22 57" fill="var(--trim)"/>
 </svg>`
}
export const jersey=(n,white)=>`<svg viewBox="0 0 46 41" width="42" aria-hidden="true">
 <path fill="${white?'#fff':'#181b20'}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" d="M15 2Q23 8 31 2L38 5L45 14L37 20L34 17V38Q23 40 12 38V17L9 20L1 14L8 5Z"/>
 <path fill="none" stroke="${white?'#586368':'#fff'}" stroke-width="2"  d="M16 3Q23 14 30 3M3 12l7 5M43 12l-7 5"/>
 <path opacity=".13" d="M12 17L15 13V34H31V13L34 17V38H12"/>
 <text x="23" y="28" fill="${white?'#141c22':'#fff'}" font-size="16"  font-family="Arial" font-weight="bold" text-anchor="middle">${n}</text></svg>`
