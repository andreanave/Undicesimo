// Rosa dimostrativa locale con dati inventati.
export const roster=Array.from({length:19},(_,i)=>['p'+i,'Demo '+(i+1),i+1])
export const fixture = {
  id: '2026-12-16',
  date: '2026-12-16',
  time: '20:00',
  place: 'Campo dimostrativo',
  whites: ['p1', 'p13', 'p4', 'p11', 'p0'],
  blacks: ['p6', 'p7', 'p18', 'p12', 'p9']
}

export function campoMaps(place){
 const query=typeof place==='string'?place.trim():''
 return query?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query):''
}
