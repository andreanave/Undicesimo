const paths={
 refresh:'M20 11a8 8 0 1 0-2 6M20 4v7h-7',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-1a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v1',
 lock:'M6 10h12q2 0 2 2v8q0 2-2 2H6q-2 0-2-2v-8q0-2 2-2M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 15v2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hidden:'M3 3l18 18M4 9l-2 3q7 10 16 4M8 6q8-3 14 6l-2 2',
 arrow:'M4 12h16M13 5l7 7-7 7',
 picture:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 17l5-5 4 4 4-5 5 5 M15 8a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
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
 'M12 23Q5 16 13 9L22 7Q41 2 38 22L33 14Q24 18 20 23L21 16L15 19Z',
 'M12 25Q4 24 6 18Q0 11 8 9Q7 2 17 4Q22 -2 29 3Q36 0 39 7Q48 6 44 14Q50 22 38 25L36 16Q32 18 28 14Q24 18 20 14Q17 18 14 16Z',
 'M8 37Q10 30 9 15Q10 2 25 4Q40 3 41 16L43 38L36 35L37 19Q28 16 24 9Q21 17 13 19L14 35Z',
 'M11 22Q5 10 16 7L15 1L25 5L31 1L30 6L42 4L37 10L45 11L38 23L34 16Q22 20 15 14Z',
 'M12 22Q9 7 24 6Q41 5 38 22L34 15Q25 12 16 15ZM8 10a6 6 0 1 1 11 0ZM32 10a6 6 0 1 1 11 0Z',
 'M11 21Q8 11 15 8Q21 2 31 6Q43 8 39 21L36 15L34 23L30 12L27 18L24 11L19 20L19 12L15 25L14 15Z',
 'M12 21Q8 14 14 10Q11 3 21 5Q28 8 36 2Q43 7 35 13L38 23L34 14Q24 19 15 15Z',
 // Corti
 'M12 20Q11 6 25 6Q39 6 38 20L34 13Q25 11 16 13Z',
 'M11 19Q8 5 20 6Q29 2 38 8L39 18L35 14L33 17H16L14 14Z',
 'M11 21Q8 14 12 10Q18 2 34 6L20 12Q18 16 14 15ZM22 13L35 7Q41 8 38 21L34 14Z',
 'M12 21L9 5Q25 3 41 5L38 21L34 13H16Z',
 'M11 18Q6 10 15 6Q17 2 27 3Q37 0 42 5L36 11L31 12Q16 10 11 18Z',
 'M12 23Q8 14 15 10L18 17L14 16ZM38 23Q42 14 35 10L32 17L36 16Z',
 'M11 23Q6 12 13 9L17 6L15 14L14 16ZM17 14L19 5Q32 0 39 9L38 21L34 14Q23 11 17 14Z',
 'M12 17Q6 12 11 9Q9 4 17 6Q21 0 26 5Q33 0 36 6Q44 6 39 15L37 19L34 13Q29 18 26 13Q22 18 18 13Z',
 // Medi e lunghi
 'M11 25Q4 14 12 7Q18 2 25 6Q34 1 40 8Q46 18 39 25L34 20Q27 18 25 9Q21 19 15 20Z',
 'M12 23Q6 18 9 10Q9 5 16 6Q24 1 33 4L42 2L38 8Q44 12 38 23L34 15Q24 9 15 15Z',
 'M11 22Q4 15 12 8Q14 2 23 5L29 3Q38 3 40 11L39 22L35 14L31 15L29 12L19 15L15 13Z',
 'M11 25Q3 23 8 16Q3 9 14 6Q19 0 25 6Q38 0 40 10Q47 11 41 22L36 27L34 15Q28 18 24 11Q21 17 14 18Z',
 'M11 23Q7 7 20 6Q17 0 25 1Q33 0 30 6Q42 7 39 23L35 15Q22 17 17 11L14 16Z',
 'M11 24Q7 13 13 8Q26 1 36 8L40 14L38 23L34 15Q24 15 20 10L15 15Z',
 'M11 22Q3 13 11 9Q10 3 19 5Q24 0 32 5Q42 5 40 17L38 27L35 13L31 18L29 12L25 20L23 10L18 17L15 13L13 28Z',
 'M8 32Q4 6 21 5Q40 0 41 18L42 36L36 31L36 15Q31 14 29 9Q26 16 15 18L14 32Z',
 'M11 22Q6 5 24 5Q42 5 39 22L35 15H15Z',
 'M11 21L12 12L19 9L18 4L24 6L29 1L30 6L36 4L33 10L39 13V22L34 16L25 13L16 16Z',
 'M11 23Q5 11 15 7Q23 3 43 4Q42 12 33 14L36 11Q28 17 16 15Z M33 13L38 10L39 22Z',
 'M11 22Q7 7 19 6Q16 0 25 1Q34 0 31 6Q43 7 39 22L35 14Q25 10 15 14Z',
 "M11 20Q8 5 25 6Q40 5 39 20L35 13L16 13Z",
 "M11 21Q8 4 25 5Q42 4 39 21L34 11L25 16L16 11Z",
 "M11 19Q7 12 12 9Q11 4 18 6Q21 1 26 5Q34 2 35 8Q43 8 39 20L35 14Q31 16 28 13Q24 17 20 13L15 14Z",
 "M12 19Q6 6 22 5Q36 3 39 13L37 19L34 13Q23 10 16 15Z",
 "M11 20L10 9L13 5L15 8L18 3L21 6L23 2L27 6L30 3L32 7L36 5L39 10L38 20L34 13H16Z",
 "M12 18L13 8L17 6H33L37 8L38 18L34 11H16Z",
 "M12 18L14 10L21 8L24 1L27 4L30 2L29 10L36 11L38 18L34 13L25 15L16 13Z",
 "M11 21Q9 6 25 6Q41 6 39 21L35 12Q30 5 29 13L21 13Q19 5 15 13Z",
 "M11 21Q6 12 13 9Q13 1 27 3Q36 5 41 2Q41 15 27 14L30 11L15 14ZM34 11L39 21V10Z",
 "M10 22Q4 6 24 4Q41 2 39 22L33 11L11 19L17 14Z",
 "M9 29Q3 3 25 3Q47 3 41 29L36 26L35 15H15L14 26Z",
 "M10 21Q3 12 10 9Q7 3 16 4Q23 -2 29 4Q39 0 39 9Q46 12 39 21L35 14Q29 19 24 13Q19 17 14 14Z",
 "M11 22Q6 4 29 4L32 6Q29 16 13 15ZM33 6Q43 11 38 22L34 13L30 12Z",
 "M11 21Q7 6 17 6L23 3L29 4Q43 7 39 21L34 14L30 12L25 14L20 12L15 14Z",
 "M11 22L13 12L8 9L18 8L14 2L24 6L28 0L30 6L42 3L36 10L43 11L39 21L34 13L24 16L16 12Z",
 "M11 21Q7 5 22 4Q42 1 39 20L35 12L27 11Q34 18 24 20Q27 14 20 12L15 13Z",
 "M10 21Q8 9 21 6Q20 0 32 2Q46 3 45 14Q39 8 34 9Q42 14 38 22L35 15Q24 8 14 16Z",
 "M10 28Q2 7 22 4L25 7Q23 14 15 16L13 27ZM25 7Q36 -1 42 13L40 28L36 22L35 16Q27 14 25 7",
 "M11 23Q8 4 25 5Q42 4 39 23L35 14L25 9L15 15Z",
 "M11 23Q5 3 24 4Q42 4 39 23L35 12Q28 16 16 11Z",
 "M8 27Q1 20 6 14Q3 6 14 5Q24 -2 34 4Q45 3 44 14Q49 22 41 28L36 14Q30 18 26 13Q19 17 14 14L12 25Z",
 "M8 36Q5 2 25 4Q45 2 42 36L37 32L35 15L25 9L15 15L13 32Z",
 "M11 21Q9 8 21 6Q14 1 25 1Q36 1 29 6Q41 8 39 21L34 14L25 10L16 14Z",
 "M8 25L10 15L5 17Q6 4 22 4L25 1L31 5Q44 6 44 18L40 15L42 25L35 18L33 12L28 17L25 12L18 17L18 12Z"
]
// Le ciocche posteriori stanno dietro al collo, senza coprire i tratti del viso.
const backHair={
 52:'M31 6Q49 1 46 27L48 35Q35 31 37 15Z',
 53:'M10 12H40Q49 22 43 29Q50 42 35 44L30 30H19L15 44Q0 42 7 29Q1 20 10 12Z',
 54:'M14 13Q1 8 4 29L1 36Q14 36 14 13M36 13Q49 8 46 29L49 36Q36 36 36 13',
 55:'M34 12Q48 14 43 23Q49 28 43 33Q48 39 40 44Q35 39 38 34L34 25Z',
 56:'M10 12H40Q52 19 45 26Q51 38 40 38Q39 46 31 41L20 41Q10 46 9 38Q0 36 5 26Q0 18 10 12Z',
 57:'M10 14H40L45 44H33L29 36H20L16 44H5Z',
 58:'M16 12H34L40 41L34 37L31 42H19L13 40Z',
 59:'M10 12H40L45 32L40 30L46 40L38 37L34 43L25 35L14 42L11 38L4 40L10 30L5 32Z',
 26:'M11 15H39L42 34L45 40L38 39L39 43L30 40H18L10 43L12 39L6 40L10 32Z',
 27:'M10 15H40Q47 28 41 30Q49 36 42 41Q40 45 32 41L18 41Q9 47 7 39Q2 36 8 31Q3 26 10 15Z',
 29:'M34 14Q49 13 44 29Q41 40 49 43Q35 47 35 36L32 23Z',
 30:'M9 12H41L46 37Q45 41 42 38L39 23L42 43Q39 46 37 41L34 26L36 44L31 42L29 33H21L19 42L14 44L16 26L13 41Q11 46 8 43L11 23L8 38Q5 41 4 37Z',
 31:'M9 17H41Q41 36 47 45L36 43L33 46L30 43H20L16 46L13 43L3 45Q8 35 9 17Z'
}
const hairDetail={
 36:'M11 12L17 9M12 15L17 12',37:'M18 9L25 13L32 9',39:'M12 11Q24 3 36 9M14 13Q24 6 35 11',
 41:'M16 8H34',44:'M15 8Q18 4 26 6T38 6M20 10Q33 12 37 8',46:'M13 13Q14 7 21 6M17 13L19 9M33 8L35 13',
 47:'M12 10q1-5 6-2M22 7q4-3 6 1M30 11q4-4 7 0',49:'M12 15L16 8M16 12L21 6M21 10L24 5M25 12V6M29 10L27 5M34 12L31 6M38 15L35 9',
 53:'M20 7Q8 11 11 23M32 7Q41 12 39 20',55:'M13 14Q17 5 28 7M39 18l4 4m-4 2 4 4m-4 2 4 4',
 57:'M10 28Q8 9 20 6M38 29Q41 9 30 6',58:'M13 14L21 8M29 8L37 14',
 16:'M14 13Q25 8 36 13',17:'M14 9L16 14M20 8L21 14M26 8L27 14M32 8L33 14',
 18:'M14 12Q18 7 24 7',19:'M13 8H37',20:'M13 12Q24 5 35 6',
 22:'M22 8Q32 5 36 10',23:'M15 10Q17 6 20 10M24 8Q27 5 30 9',
 24:'M11 16Q11 8 20 8M30 8Q38 9 39 16',25:'M14 12Q16 7 25 6M22 10Q31 6 35 7',
 26:'M14 10L19 8L23 10L31 6',27:'M10 17Q8 10 18 9M30 9Q38 8 38 16',
 28:'M12 14L20 8M15 15L23 8M36 13L30 8',29:'M14 12Q21 5 32 9',
 30:'M12 10L10 16M19 8L17 13M28 7L27 12M35 9L35 14',
 31:'M10 26Q8 10 22 8M35 10Q40 12 39 28',
 32:'M15 12H35M17 9H22',33:'M20 11L24 9L26 11L31 8',
 34:'M14 12Q18 7 37 7M22 12Q31 12 36 9',
 35:'M12 16Q12 10 21 6M16 12L22 7M21 11L24 6M29 11L26 6M34 12L28 7M38 16Q38 10 29 6'
}
export const cutGroups={
 Corti:[7,16,3,6,17,18,19,20,21,22,23,4,32,33,36,37,38,39,40,41,42,43],
 Medi:[0,1,2,8,9,12,15,24,25,26,34,44,45,46,47,48,49,50,51],
 Lunghi:[5,10,11,13,14,27,28,29,30,31,35,52,53,54,55,56,57,58,59]
}
const beards=[
 '',
 'M12 21L17 29Q25 26 33 29L38 21Q38 39 25 39Q12 39 12 21',
 'M12 22L17 30Q25 37 33 30L38 22Q38 38 25 38Q12 38 12 22',
 'M17 31Q20 26 25 28Q30 26 33 31L25 29Z',
 'M19 30Q25 25 31 30L29 37L25 40L21 37Z',
 'M25 28Q21 27 18 29Q14 31 13 27Q11 35 21 32L25 30L29 32Q39 35 37 27Q36 31 32 29Q29 27 25 28Z',
 'M12 22L17 30L25 29L33 30L38 22Q37 39 25 44Q13 39 12 22',
 'M12 21L16 20L17 30L13 28ZM38 21L34 20L33 30L37 28Z',
 'M17 29Q23 27 25 29Q29 27 33 29L34 35L31 34L30 31H20L19 34L16 35Z',
 'M22 28H28V30H22Z','M22 34H28L25 37Z',
 "M17 30L23 28H27L33 30L25 29.5Z",
 "M25 29Q20 26 15 31L23 30L25 29L27 30L35 31Q30 26 25 29",
 "M16 32Q18 27 25 28Q33 27 34 32L29 31L25 29L21 31Z",
 "M25 29Q18 26 15 30Q11 32 12 27Q9 35 18 32L25 29L32 32Q41 35 38 27Q39 32 35 30Q32 26 25 29M22 34L25 39L28 34Z",
 "M17 32Q22 37 24 33H26Q28 37 33 32Q30 39 25 39Q20 39 17 32",
 "M12 21Q18 42 32 32L38 21Q35 39 25 39Q14 39 12 21",
 "M12 22L17 29L20 28H30L33 29L38 22L35 36L31 39H19L15 36ZM19 30L21 34H29L31 30Z",
 "M12 22L17 30L25 28L33 30L38 22Q37 39 29 42L25 37L21 42Q13 39 12 22",
 "M12 20H15L19 28L22 30L17 34L12 29ZM38 20H35L31 28L28 30L33 34L38 29Z",
 "M19 33Q25 37 31 33L29 39L25 43L21 39Z",
 "M16 31L21 28H29L34 31L25 29ZM22 34H28L25 36Z",
 "M12 21L17 29L21 33Q25 36 29 33L33 29L38 21Q40 41 25 41Q10 41 12 21",
 "M12 22L17 28L25 34L33 28L38 22L34 34L25 41L16 34Z",
 "M21 29L19 34L23 38H27L31 34L29 29L28 34H22Z"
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
 `<path d="M12 14Q3 10 8 3Q9 9 18 9M38 14Q47 10 42 3Q41 9 32 9" fill="#fc4343" stroke="#a51a25" stroke-linejoin="round"/>`,
 '<path fill="#f35f25" d="M10 15Q10 4 25 4Q40 4 40 15Z"/><circle fill="#ffc346" cx="25" cy="4" r="3.7"/><rect x="9" y="12" width="32" height="5" rx="2" fill="#ffb332"/><path d="M21 13h8v3h-8z" fill="#fff5c3"/>',
 '<path d="M9 22V15A16 13 0 0 1 41 15V22" stroke="#1b2035" stroke-width="3" fill="none"/><rect x="6" y="17" width="7" height="12" rx="3" fill="#845af9"/><rect x="37" y="17" width="7" height="12" rx="3" fill="#845af9"/><path d="M8 21v4m34-4v4" stroke="#fff" stroke-width="2"/>',
 '<path d="M8 14Q25 11 42 14L38 17H12Z" fill="#ac7331"/><path d="M15 14L17 3Q22 6 25 4Q29 6 33 3L35 14Z" fill="#e1a44f"/><path d="M16 11H34" stroke="#853921" stroke-width="2"/><path d="M4 10Q25 17 46 10Q44 18 25 16Q6 18 4 10" fill="#fbc979"/>',
 '<path d="M17 16L27 1L33 16Z" fill="#c447ff"/><path d="M23 7l7 2m-11 3 13 2" stroke="#63ffe3" stroke-width="2"/><circle cx="27" cy="2" r="2" fill="#ffe645"/>'
]
function eyewear(index){
 if(index>=9)return [
 "<path fill=\"#142958\" d=\"M9 19H41L38 25L29 26L25 22L21 26L12 25Z\"/><path fill=\"#60e7ff\" d=\"M11 20H39L37 23H29L26 21H24L20 23H13Z\"/>",
 "<path fill=\"#b1242b\" d=\"M9 20H41V22H37L36 24H29L27 22H23L21 24H14L13 22H9Z\"/>",
 "<path fill=\"#ab722e\" d=\"M11 21L15 18H22L24 21H26L28 18H35L39 21L35 26H28L26 22H24L22 26H15Z\"/><path fill=\"#463852\" d=\"M13 21L16 19H21L23 21L21 25H16ZM27 21L29 19H34L37 21L34 25H29Z\"/>",
 "<path fill=\"#e6bb57\" d=\"M26 22A5 5 0 1 0 36 22A5 5 0 1 0 26 22M35 22A4 4 0 1 1 27 22A4 4 0 1 1 35 22M35 24L39 33L38 34Z\"/>",
 "<path fill=\"#551d42\" d=\"M8 17L23 20H27L42 17L36 25H29L26 22H24L21 25H14Z\"/><path fill=\"#bc5488\" d=\"M12 19L21 21H14ZM38 19L29 21H36Z\"/>",
 "<path fill=\"#152034\" d=\"M9 18H41V26H29L25 24L21 26H9Z\"/><path fill=\"#ff9b37\" d=\"M11 19H39V24H30L25 22L20 24H11Z\"/><path fill=\"#fff6b8\" d=\"M15 19H19L15 24H11Z\"/>",
 "<path fill=\"white\" d=\"M10 18H40V26H27V23H23V26H10Z\"/><path fill=\"#f03555\" d=\"M12 19H22V25H12Z\"/><path fill=\"#2aaee7\" d=\"M28 19H38V25H28Z\"/>"
 ][index-9]
 if(index===1||index===2)return `<g fill="none" stroke="#25232a" stroke-width="1.15"><path d="M11 21h3M23 22q2-2 4 0M36 21h3"/>${[14,27].map(x=>`<rect x="${x}" y="18.8" width="9" height="7" rx="${index===1?4:1.6}"/>`).join('')}</g>`
 if(index===3)return `<path fill="#161925" d="M10 19H40V22H38V24H36V26H29V24H27V21H23V24H21V26H14V24H12V22H10Z"/>
 <path fill="none" stroke="white" stroke-width="1.4" d="M13 20l4 4m0-4 3 3m9-3 4 4m0-4 3 3"/>`
 if(index===4)return `<path fill="#1e2430" d="M12 16L38 22V24L12 18Z"/><circle cx="31" cy="22" r="5" fill="#1e2430"/><path d="M29 20l4 4m0-4-4 4" stroke="#faf7e1" stroke-width="1.1"/>`
 if(index===5)return `<g fill="#e62c59" stroke="#9e1644" stroke-width=".6"><path d="M12 21H38"/>${[19,31].map(x=>`<path d="M${x} 27c-11-7-3-11 0-7c3-4 11 0 0 7"/>`).join('')}</g>`
 if(index===6)return '<path d="M10 20L14 19Q25 20 36 19L40 20M14 20Q16 32 23 22L23 20M27 20L27 22Q34 32 36 20Z" fill="#1e3341" stroke="#fdcc65" stroke-width="1.5"/><path d="M16 21l3 3m11-3 3 3" stroke="#fff" opacity=".7"/>'
 if(index===8)return '<path d="M10 19L23 20H27L40 19 38 24Q31 29 27 23L25 22 23 23Q19 29 12 24Z" fill="#16224a" stroke="#131a27" stroke-width="1.3"/><path d="M13 21L21 22M29 22L37 21" stroke="#63efdb" stroke-width="1.5"/><path d="M16 21L18 24M31 21L33 24" stroke="white" opacity=".8"/>'
 if(index===7)return '<path d="M10 19Q25 16 40 19L38 25H28L25 22L22 25H12Z" fill="#4140c9" stroke="#221844" stroke-width="1.4"/><path d="M13 21l7-1m8 0 8 1" stroke="#42faff" stroke-width="2"/>'
 return ''
}
const mouths=[
 '<path fill="white" d="M21 30h8q-4 6-8 0"/>',
 '<path d="M21 31q5 3 9-2" stroke="#542519" stroke-linecap="round" stroke-width="1.6" fill="none"/>',
 '<path d="M19 30Q25 33 31 30Q25 41 19 30" fill="#52182b"/><path d="M23 32Q26 31 29 32Q29 39 25 37Q22 36 23 32" fill="#ff7689"/>',
 '<circle cx="29" cy="32" r="7" fill="#ff7ebc" stroke="#db4c91"/><path d="M24 31q1-4 5-4" stroke="#ffdeed" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
 '<rect x="19" y="29" width="12" height="5" rx="2" fill="white"/><path stroke="#b2ccd3" stroke-width=".7" d="M19 31.5h12M23 29v5M27 29v5"/>',
 '<ellipse cx="25" cy="32" rx="3" ry="3.8" fill="#562734"/><path d="M23 34q2-3 4 0" fill="#fe7f94"/>',
 '<path d="M18 29H32Q25 43 18 29" fill="#51172d"/><path d="M19 30H31" stroke="#fff" stroke-width="2"/><path d="M22 35q2-4 6 0q-3 3-6 0" fill="#ff788f"/>',
 '<path d="M21 32h8" stroke="#511e1e" stroke-width="1.7" stroke-linecap="round"/>',
 '<path d="M21 32Q25 28 29 32" stroke="#5d2f29" stroke-width="1.6" fill="none"/><path d="M35 23q-5 7 0 7t0-7" fill="#47cbfa"/>',
 "<path fill=\"#652b26\" d=\"M19 31Q27 34 32 28Q31 35 19 31\"/>",
 "<path fill=\"#682633\" d=\"M22 31Q25 27 28 31Q25 36 22 31\"/><path fill=\"#ffa593\" d=\"M24 31H26L25 32Z\"/>",
 "<path fill=\"#c93654\" d=\"M21 31L24 29L25 30L26 29L29 31Q25 36 21 31\"/>",
 "<path fill=\"#491e28\" d=\"M18 29H32Q25 41 18 29\"/><path fill=\"white\" d=\"M19 29H31L29 32H27V30H24V32H21Z\"/>",
 "<path fill=\"white\" d=\"M17 29Q25 32 33 29Q25 40 17 29\"/>",
 "<path fill=\"#542329\" d=\"M19 33Q25 26 31 33Q25 31 19 33\"/>",
 "<path fill=\"#502031\" d=\"M21 32C21 25 29 25 29 32S21 39 21 32\"/><path fill=\"#fe8796\" d=\"M22 34Q25 32 28 34Q25 38 22 34\"/>",
 "<path fill=\"#512135\" d=\"M19 30L31 29Q29 36 19 30\"/><path fill=\"#fe7082\" d=\"M26 32L30 30Q36 36 31 36Z\"/>",
 "<path fill=\"#411633\" d=\"M18 33Q25 23 32 33L30 35H20Z\"/><path fill=\"white\" d=\"M21 31Q25 27 29 31Z\"/><path fill=\"#fc7086\" d=\"M22 35Q25 32 28 35Z\"/>",
 "<path fill=\"#552319\" d=\"M19 32L24 29L27 31L31 30L27 33L24 31Z\"/>",
 "<path fill=\"white\" d=\"M18 29H32Q25 39 18 29\"/><path fill=\"#7999b0\" d=\"M19 31H31V32H19ZM21 30H22V33H21ZM24 30H25V33H24ZM27 30H28V33H27Z\"/>",
 "<path fill=\"#552319\" d=\"M21 30H29V32H21Z\"/><path fill=\"#2b424d\" d=\"M25 30H32L36 33L33 36L29 32H25Z\"/><path fill=\"#91dce7\" d=\"M31 32H34V34H31Z\"/>",
 "<path fill=\"white\" d=\"M19 30H31L29 33H21Z\"/><path fill=\"#c86460\" d=\"M22 32Q25 37 28 32Z\"/>",
 "<path fill=\"#562231\" d=\"M20 31Q25 28 28 31Q25 34 20 31\"/><path fill=\"#eafaff\" d=\"M30 31L36 29V31ZM30 32L36 33V35Z\"/>",
 "<path fill=\"#5b1d30\" d=\"M18 29H32Q25 40 18 29\"/><path fill=\"white\" d=\"M20 29H30L28 33L27 30H23L22 33Z\"/>"
]
const marks={
 dimple:()=>'<path fill="#914333" d="M17 29Q15 31 19 32ZM33 29Q35 31 31 32Z"/>',
 ink:()=>'<path fill="#293142" d="M30 27L33 24L36 27L33 30Z"/><path fill="#87e2cc" d="M32 27L33 26L34 27L33 28Z"/>',
 eleven:()=>'<path fill="white" d="M30 25H32V30H30ZM34 25H36V30H34Z"/>',
 paint:()=>'<path fill="#185ac0" d="M13 25H20V27H13Z"/><path fill="#ffcb36" d="M13 27H20V29H13Z"/>',
 slash:()=>'<path fill="#a33527" d="M14 24L17 29L15 28ZM17 24L20 29L18 28ZM20 24L23 29L21 28Z"/>',
 cross:()=>'<path fill="#eeeef6" d="M10 27H11V34H10ZM8 29H13V30H8Z"/>',
 patch:()=>'<path fill="#eac599" d="M29 28L35 24L37 27L31 31Z"/><path fill="white" d="M31 27L33 26L35 28L33 29Z"/>',
 heart:()=>'<path fill="#e32c53" d="M17 30C9 25 16 23 17 26C18 23 25 25 17 30"/>',
 bar:()=>'<path fill="#dbebef" d="M17 15H18V20H17ZM16 15H19V16H16ZM16 19H19V20H16Z"/>',
 hoop:()=>'<path fill="#ffc749" d="M8 27Q11 36 14 27H13Q11 33 9 27Z"/>',
 stud:()=>'<path fill="white" d="M38 24L40 26L38 28L36 26Z"/>',
 ring:()=>'<path fill="#e3bf62" d="M23 26Q25 31 27 26H26Q25 29 24 26Z"/>',
 freckles:dark=>`<g fill="${dark?'#f7be96':'#793918'}" opacity=".8">${[15,17,19,21,29,31,33,35].map((x,k)=>`<circle cx="${x}" cy="${[25,26.6,25.2,26,26,25.2,26.6,25][k]}" r=".62"/>`).join('')}</g>`,
 mole:()=>'<circle cx="33.5" cy="28" r="1.1" fill="#391d18"/>',
 tape:()=>'<rect x="21" y="24.8" width="8" height="3" rx="1" fill="#fff"/><path stroke="#cebfa8" d="M23 26h1m2 0h1"/>',
 bolt:()=>'<path d="M13 24L18 23L16 26H18L13 31L14 27H12Z" fill="#ffe635" stroke="#a56517" stroke-width=".45"/>',
 earring:()=>'<circle cx="39" cy="27.8" r="2" fill="none" stroke="#ffda40" stroke-width="1.3"/>',
 stripes:()=>'<path d="M30 25l5 1M30 27l5 1" stroke="#1b323c" stroke-width="1.3" stroke-linecap="round"/>',
 scar:()=>'<path d="M31 15L34 27M30 17l3-1m-1 9 3-1" stroke="#ba5844" stroke-linecap="round" stroke-width="1.1"/>',
 blush:()=>'<g fill="#e94662" opacity=".54"><ellipse cx="17" cy="26" rx="3.5" ry="1.7"/><ellipse cx="33" cy="26" rx="3.5" ry="1.7"/></g>',
 diamond:()=>'<path d="M8 25h5l-2.5 4Z" fill="#8af5ff" stroke="white" stroke-width="1"/>',
 sweat:()=>'<path d="M12 15q-6 9 0 9t0-9" fill="#50ccff" stroke="#e9fcff" stroke-width=".7"/>',
 star:()=>'<path d="M33 24l1 2 2 .3-1.6 1.5.5 2.2-1.9-1-2 1 .5-2.2L30 26.3l2-.3Z" fill="#ffdf4a" stroke="#a25118" stroke-width=".45"/>',
 flag:()=>'<path d="M13 27h6" stroke="white" stroke-width="3"/><path d="M13 27h2" stroke="#0aab67" stroke-width="3"/><path d="M17 27h2" stroke="#ec3131" stroke-width="3"/>'
}
export const markKeys=Object.keys(marks)
function captainBand(portrait){
 return portrait?`<path d="M59.4 54.8L68.3 53L70 59.3L60 61Z" fill="#ffdc40" stroke="#ba721c" stroke-width=".6"/>
 <path d="M65.9 55.8Q62.1 54.9 63 58Q63.7 60 66.3 58.2" fill="none" stroke="#31240c" stroke-width="1.3" stroke-linecap="round"/>`:
 '<path d="M36 43L41 42L44 46L37 48Z" fill="#ffdc40"/>'
}
// Lo stesso giorno di gara dà lo stesso disegno in qualunque fuso orario.
// Sette giorni spostano la scelta di un posto nel ciclo di tre.
const balls=['pallone-onda.svg','pallone-notte.svg','pallone-lampo.svg']
export function matchBall(date){
 const day=Date.parse(date+'T00:00:00Z')/86400000
 return balls[Number.isInteger(day)?(day%balls.length+balls.length)%balls.length:0]
}

// Gli indici appartengono anche agli avatar salvati. Aggiungere i valori in coda.
export const faceOptions={
 cut:['Taglio',['Ciuffo','Riga centrale','Ricci','Corto','A punta','Raccolti','Sfumato','Rasato','Cresta','Frangia','Afro','Lunghi','Ribelli','Doppio bun','Trecce','Pompadour','Buzz cut','French crop','Ivy League','Flat top','Sfumatura alta','Stempiato','Riga laterale','Ricci sfumati','Tendina','All’indietro','Mullet','Mossi lunghi','Chignon alto','Coda bassa','Dreadlocks','Alle spalle','Caesar','Cresta a onde','Ciuffo laterale','Treccine alte',"Doppio fade", "Riga a V", "Riccio corto", "Ondine", "Spazzola", "Taglio militare", "Cresta stretta", "Tempie alte", "Ciuffo a onda", "Frangia obliqua", "Caschetto", "Ricci alti", "Riga profonda", "Treccine aderenti", "Punk", "Boccolo", "Coda alta", "Onde lunghe", "Doppia coda", "Treccia laterale", "Afro lungo", "Liscio lungo", "Samurai", "Shag"]],
 hair:['Capelli',['Bruno','Castano','Nero','Caffè','Ramato','Biondo','Argento','Platino','Rame','Rosa','Blu','Viola','Menta','Rosso',"Cenere", "Cioccolato", "Bianco", "Sabbia", "Borgogna", "Ottanio", "Lilla", "Lime"],['#38241b','#74432b','#211d25','#4c3021','#b75a27','#e7b852','#bfc1c6','#ffefc2','#f3722f','#ff6dac','#2074d4','#9841d1','#30cea0','#d82941',"#817870", "#502821", "#f6f7fc", "#c6a674", "#7c1838", "#0a6d77", "#bf9aff", "#b8e439"]],
 skin:['Carnagione',['Miele','Chiara','Bronzo','Pesca','Ambra','Scura','Ebano'],['#efaa70','#ffdbb4','#b67244','#f7be96','#d88d58','#895038','#5e3529']],
 beard:['Barba',['Senza barba','Piena','Corta','Baffi','Pizzetto','Manubrio','Vichinga','Basette','Ferro di cavallo','Baffo corto','Mosca',"Baffo sottile", "Baffo a punta", "Tricheco", "Imperiale", "Ancora", "Sottogola", "Barba box", "Doppia punta", "Basette rétro", "Pizzetto lungo", "Baffi e mosca", "Barba tonda", "Barba a V", "Pizzetto aperto"]],
 glasses:['Occhiali',['Nessuno','Tondi','Rettangolari','Pixel','Pirata','A cuore','Aviatore','Visiera','Sport',"Ghiaccio", "Sottili rossi", "Esagonali", "Monocolo", "Cat eye", "Maschera sci", "Occhiali 3D"]],
 hat:['In testa',['Niente','Bandana','Fascia Italia','Corona','Cappellino','Aureola','Cornetti','Berretto','Cuffie','Cowboy','Festa','Portiere',"Bucket", "Basco", "Fascia fluo", "Visiera tennis", "Cuffia con pon pon", "Cappello di paglia", "Orecchie gatto", "Casco da rugby"]],
 mood:['Bocca',['Sorriso','Occhiolino','Linguaccia','Bolla rosa','Denti stretti','Stupore','Risata','Impassibile','Lacrimuccia',"Mezzo sorriso", "Fischio", "Bacio", "Dente mancante", "Sorriso largo", "Broncio", "Sbadiglio", "Lingua di lato", "Urlo", "Dubbio", "Apparecchio", "Fischietto", "Morso", "Sbuffo", "Canini"]],
 shape:['Viso',['Ovale','Tondo','Squadrato','Affusolato']],
 eyes:['Sguardo',['Classico','Spalancato','Sorridente','Assonnato','Arrabbiato','A stella','Concentrato','A spirale','Robot',"A cuore", "Chiusi", "Mandorla", "Gatto", "Sospetto", "Dolci", "A croce", "A fessura", "A saetta", "A bersaglio", "Serrati", "Pixel"]],
 iris:['Occhi',['Moro','Nocciola','Verde','Cielo','Grigio','Miele','Viola',"Turchese", "Oliva", "Ghiaccio", "Ambra", "Notte"],['#291b18','#8a4828','#107358','#167bc4','#687687','#e49526','#8644dc',"#099eaa", "#787d33", "#79c4f7", "#c36616", "#162642"]],
 brow:['Sopracciglia',['Classiche','Folte','Ad arco','Decise','Alzata','Monociglio',"Taglio", "Doppia tacca", "Scettico", "Preoccupato", "Aggressivo", "A tetto", "Corte", "Sorpreso", "Ad ala", "Discendenti"]],
 nose:['Naso',['Piccolo','Largo','A punta','Tondo',"Ad uncino", "All’insù", "Dritto", "A patata"]],
 shirt:['Maglia',['Di ruolo','Bianca','Nera','Azzurra','Rossa','Viola','Lime','Menta','Arancio','Bordeaux','Notte','Rosa','Oro','Petrolio'],['#98a9af','#fff','#242639','#3590ff','#ed374c','#8549ed','#b7ed34','#77e5c4','#ff803e','#89163c','#152650','#ff9db7','#ffc85a','#026967']],
 pattern:['Motivo',['Verticale','Tinta unita','Orizzontale','Diagonale','A metà','Scacchi','Doppia V','Gessata','Saetta']],
 neck:['Al collo',['Niente','Catena','Medaglia','Papillon',"Sciarpa", "Cravatta", "Collana surf", "Foulard", "Medaglia d’argento", "Cuffie al collo"]],
 scene:['Intorno a te',['Niente','Stadio','Fulmini','Spighe','Codice','Palestra','Chef','Stelle','Coriandoli']],
 captain:['Sul braccio',['Niente','Capitano']],
 ...Object.fromEntries(Object.entries({freckles:'Lentiggini',mole:'Neo',tape:'Cerotto',bolt:'Fulmine',earring:'Orecchino',stripes:'Strisce',scar:'Cicatrice',blush:'Rossore',diamond:'Diamante',sweat:'Sudore',star:'Stella',flag:'Tricolore',"ring": "Septum", "stud": "Punto luce", "hoop": "Cerchio", "bar": "Piercing", "heart": "Cuoricino", "patch": "Benda", "cross": "Croce", "slash": "Tre graffi", "paint": "Blu e oro", "eleven": "Numero 11", "ink": "Rombo", "dimple": "Fossette"}).map(([field,label])=>[field,[label,['No','Sì']]]))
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
// Stemma autonomo anche quando WebKit ricompone una figurina dopo lo scorrimento.
const badge=`<g transform="translate(45 51)" aria-hidden="true">
 <path d="M.6.6 3 1.7V5a1.5 1.5 0 0 0 3 0V1.7L8.4.6V5.5a3.9 3.9 0 0 1-7.8 0Z" fill="#42b76a" stroke="#f4fffe" stroke-width=".5"/>
 <circle cx="4.5" cy="5" r="2.1" fill="#fff" stroke="#102033" stroke-width=".5"/>
 <path d="M4.5 4l1 .7-.4 1.1H4l-.5-1.1Z" fill="#102033"/>
</g>`
function incognito(portrait){
 const head=`<path d="M25 3C14 3 10 11 11 21Q8 21 10 27L13 29Q15 35 19 37V42L25 46L31 42V37Q35 35 37 29L40 27Q42 21 39 21C40 11 36 3 25 3Z" fill="#102738" stroke="#fff9" stroke-width="1"/>
 <path d="M19 16C19 9 31 9 31 16C31 21 25 20 25 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
 <circle cx="25" cy="30" r="2.1" fill="#fff"/>`
 const label='role="img" aria-label="Avatar da creare"'
 if(!portrait)return `<svg class="avatar incognito" viewBox="0 0 50 50" ${label}>
 <rect width="50" height="50" fill="#d2e7df"/>${head}
 <path d="M3 52Q4 44 19 39L25 43L31 39Q46 44 47 52" fill="#102738"/></svg>`
 return `<svg class="portrait incognito" width="74" height="66" viewBox="0 0 74 66" ${label}>
 <g transform="translate(12 0)">${head}</g>
 <path d="M2 66L7 50Q9 47 13 46L30 40L37 46L44 40L61 46Q65 47 67 50L72 66" fill="#102738" stroke="#fff9" stroke-width="1"/>
 <path d="M10 50L26 44M10 54L26 48M48 44L64 50M48 48L64 54M29 41L37 48L45 41" fill="none" stroke="var(--kit)" stroke-width="2"/>
 ${badge}</svg>`
}
function features(f,hair){
 const color=faceOptions.iris[2][f.iris]
 const eye=[
  '<circle cy="22" r="1.75"/>',
  '<circle cy="22" r="2.9" fill="white"/><circle cy="22" r="1.85"/><circle cx=".6" cy="21.4" r=".55" fill="white"/>',
  '<path d="M-2.3 23Q0 18 2.3 23" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  '<path d="M-2.5 22h5q-2.5 5-5 0" fill="#fff"/><path d="M-1.5 22h3q-1.5 4-3 0"/><path d="M-3 22h6" stroke="currentColor" stroke-width="1.2"/>',
  '<path d="M-3 20L3 22Q-2 27-3 20" fill="#fff"/><circle cx=".5" cy="22" r="1.5"/>',
  '<path d="M0 19L1 21L3 21.3L1.5 23L2 25L0 24L-2 25L-1.5 23L-3 21.3L-1 21Z" stroke="#ffca37" stroke-width=".9"/>',
  '<path fill="white" d="M-3 21L3 22Q0 26-3 21"/><circle cy="22.4" r="1.45"/><path stroke="currentColor" d="M-3 21L3 22"/>',
  '<circle cy="22" r="3" fill="white"/><path d="M0 22q1-1 1 0t-2 1t0-3q3-1 3 2t-4 2" fill="none" stroke="currentColor" stroke-width=".8"/>',
  '<rect x="-3.6" y="20" width="7.2" height="4.3" rx="1" fill="#192533"/><path stroke="#73fffd" stroke-width="1.5" d="M-2.5 22h5"/>',
 "<path fill=\"#ef3156\" d=\"M0 25C-7 21 -2 17 0 21C2 17 7 21 0 25\"/>",
 "<path fill=\"currentColor\" d=\"M-4 21Q0 24 4 21Q0 27 -4 21\"/>",
 "<path fill=\"white\" d=\"M-4 22Q0 17 4 22Q0 27 -4 22\"/><path fill=\"currentColor\" d=\"M-2 22A2 2 0 1 0 2 22A2 2 0 1 0 -2 22\"/>",
 "<path fill=\"#abef78\" d=\"M-4 20L3 22Q-2 27 -4 20\"/><path fill=\"#1b1929\" d=\"M-1 20L0 22L-1 24L-2 22Z\"/>",
 "<path fill=\"white\" d=\"M-3 21H3Q0 26 -3 21\"/><path fill=\"currentColor\" d=\"M-3 21H0V23H-2Z\"/>",
 "<path fill=\"currentColor\" d=\"M-3 22A3 3 0 1 0 3 22A3 3 0 1 0 -3 22\"/><path fill=\"white\" d=\"M-2 21A1 1 0 1 0 0 21A1 1 0 1 0 -2 21M1 23H2V24H1Z\"/>",
 "<path fill=\"currentColor\" d=\"M-3 21L-2 19L0 21L2 19L3 21L1 22L3 24L2 25L0 23L-2 25L-3 24L-1 22Z\"/>",
 "<path fill=\"currentColor\" d=\"M-4 21H4V23H-4Z\"/>",
 "<path fill=\"#ffb314\" d=\"M-1 19H3L0 22H2L-2 26L-1 23H-3Z\"/>",
 "<path fill=\"white\" d=\"M-3 22A3 3 0 1 0 3 22A3 3 0 1 0 -3 22\"/><path fill=\"currentColor\" d=\"M-2 22A2 2 0 1 0 2 22A2 2 0 1 0 -2 22\"/><path fill=\"white\" d=\"M-1 22H1V23H-1Z\"/>",
 "<path fill=\"currentColor\" d=\"M-3 19L3 22L-3 25V23L0 22L-3 21Z\"/>",
 "<path fill=\"currentColor\" d=\"M-2 20H2V24H-2Z\"/><path fill=\"white\" d=\"M-1 20H0V21H-1Z\"/>"
 ][f.eyes]
 const brow=['M16 19l5 -1m8 0 5 1','M15 18h7m6 0h7','M16 19q3-4 6-1m6 0q3-3 6 1','M15 17l7 2m6 0 7-2','M16 19h6m6-2q3-3 6 0','M15 18q10 2 20 0',
 "M15 18L17 18M20 18L22 18M28 18H35",
 "M15 18H21M28 18H29M32 18H32.2M35 18H36",
 "M15 16Q19 13 22 17M28 19L35 17",
 "M15 19L22 16M28 16L35 19",
 "M14 16L21 19H22M28 19H29L36 16",
 "M15 18L18 16L22 18M28 18L32 16L35 18",
 "M17 18H21M29 18H33",
 "M15 16Q19 12 22 16M28 16Q31 12 35 16",
 "M13 16L16 18L22 17M28 17L34 18L37 16",
 "M16 18Q20 15 22 15M28 15Q30 15 34 18"][f.brow]
 const nose=['M25 23l-1 3h2','M22 25q3 3 6 0','M25 23l-2 4h4','M23 25a2 2 0 1 0 4 0',
 "M25 22Q21 27 26 26",
 "M22 26Q25 23 28 26",
 "M24 22V27H27",
 "M22 26Q22 24 25 24T28 26Q25 29 22 26"][f.nose]
 return `<g color="${color}" fill="${color}"><g transform="translate(19 0)">${eye}</g>
 ${f.mood===1?'<path d="M29 23q2-3 4 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/>':`<g transform="translate(31 0) scale(-1 1)">${eye}</g>`}</g>
 <path d="${brow}" fill="none" stroke="${hair}" stroke-width="${f.brow===1?2.8:1.6}" stroke-linecap="round"/>
 <path d="${nose}" fill="none" stroke="#632b17" opacity=".48" stroke-width="1.1" stroke-linecap="round"/>`
}
function outfit(f,portrait){
 const base=f.shirt?faceOptions.shirt[2][f.shirt]:['var(--kit)','#174f40'][+!portrait]
 const contrast=[2,5,9,10,13].includes(f.shirt)?'#fff':f.shirt?'#16223b':portrait?'var(--dark)':'#09152d'
 const style=[
  'M16 66V46L22 44V66M30 66V43H44V66M52 66V44L58 46V66','',
  'M8 50H66L68 55H6ZM4 60H70L72 65H2Z',
  'M11 66L52 43L62 47L25 66Z','M37 40H45L63 47Q67 48 68 52L72 66H37Z',
  'M17 48h8v8h-8ZM33 48h8v8h-8ZM49 48h8v8h-8ZM25 56h8v8h-8ZM41 56h8v8h-8Z',
  'M12 47L16 45.5 37 55 58 45.5 62 47 37 59ZM12 53L16 51.5 37 61 58 51.5 62 53 37 65Z',
  Array.from({length:11},(_,i)=>'M'+(12+5*i)+' 47h1.25v19h-1.25Z').join(''),
  'M52 43L61 47 41 54 48 57 19 66H9L36 56 30 53Z'
 ][f.pattern]
 const extra=[
  '',
  '<path d="M27.5 42Q37 60 46.5 42" stroke="#fbd27c" stroke-width=".8" fill="none"/><circle cx="37" cy="51.6" r="1.7" fill="#ffe176" stroke="#cf8424"/>',
  '<path d="M27 42l10 15 10-15" fill="none" stroke="#ee424f" stroke-width="3"/><circle cx="37" cy="58" r="4.6" fill="#ffcf44" stroke="#d28220"/><path d="M35 57l2-1v4" stroke="#883818" fill="none"/>',
  '<path d="M30 44l7 3 7-3v8l-7-3-7 3Z" fill="#f83959" stroke="#962038"/><circle cx="37" cy="48" r="2.3" fill="#bf1639"/>',
 "<path fill=\"#a22236\" d=\"M25 42Q37 49 49 42L47 50H32L31 63H25Z\"/><path fill=\"white\" d=\"M25 54H32V56H25ZM25 59H31V61H25Z\"/>",
 "<path fill=\"#327ee3\" d=\"M33 46H41L39 50L41 61L37 65L33 61L35 50Z\"/><path fill=\"#93daff\" d=\"M34 57L40 53V55L34 59Z\"/>",
 "<path fill=\"#624033\" d=\"M27 42L37 51L47 42L37 53Z\"/><path fill=\"#25cfcb\" d=\"M34 51L37 49L40 51L37 56Z\"/>",
 "<path fill=\"#922dd0\" d=\"M26 43L37 47L48 43L38 53Z\"/><path fill=\"#ffc467\" d=\"M32 47L37 48L42 47L37 50Z\"/>",
 "<path fill=\"#265cc0\" d=\"M26 42H29L37 54L45 42H48L37 58Z\"/><path fill=\"#dce4ef\" d=\"M32 57A5 5 0 1 0 42 57A5 5 0 1 0 32 57\"/><path fill=\"#7892b7\" d=\"M35 54H39V60H35Z\"/>",
 "<path fill=\"#222634\" d=\"M25 43Q37 56 49 43L47 51Q37 57 27 51Z\"/><path fill=\"#5cdace\" d=\"M24 43H30V53H24ZM44 43H50V53H44Z\"/>"
 ][f.neck]
 const shirt=`<path fill="${base}" d="M2 66L6 52Q7 48 11 47L29 40H45L63 47Q67 48 68 52L72 66Z"/>
 ${style?`<path fill="${contrast}" d="${style}" opacity=".52"/>`:''}`
 return {shirt,extra}
}
// Accessori nel sistema di coordinate del volto (50 × 50).
function fittedHead(f){
 const wide=f.shape===1?1.06:f.shape===2?1.035:1
 const cap=[
 '',
 '<path fill="#992936" d="M37 13L44 8 47 11 40 14 46 20 43 22Z"/><path fill="#db3743" d="M10 12Q25 9 40 12L39 17Q25 14 11 17Z"/><path fill="none" stroke="#ffafa3" stroke-width=".55" d="M11 13Q25 10 39 13"/>',
 '<path fill="#fff" d="M10 12Q25 9 40 12L39 16Q25 13 11 16Z"/><path fill="#009667" d="M10 12Q15 11 20 11V14.6L11 16Z"/><path fill="#ec3c35" d="M30 11Q35 11 40 12L39 16L30 14.6Z"/>',
 `<path fill="#1b1018" opacity=".23" d="M12 9Q25 6 38 9L37 13Q25 11 13 13Z"/>
 <path fill="#b47426" d="M12 10L10 2 17 7 19 2 25 8 31 2 33 7 40 2 38 10Z"/>
 <path fill="#ffcf53" d="M11 3L19 7 25 .6 31 7 39 3 37 11Q25 9 13 11Z"/>
 <path fill="#eb9731" d="M11 3L16 9 13 10ZM39 3L34 9 37 10ZM25 1L30 8H25Z"/>
 <path d="M12.4 9Q25 6.7 37.6 9L37.2 11Q25 9 12.8 11Z" fill="#ffd663" stroke="#ffedac" stroke-width=".45"/>
 <path fill="#9d2637" d="M25 3.2L26.8 5.5 25 7.5 23.2 5.5Z"/>`,
 `<path d="M10 14Q10 1 25 1Q39 1 40 15Z" fill="var(--dark,#173f37)"/><path d="M26 2Q32 6 32 14" stroke="#fff4" fill="none" stroke-width=".5"/><path d="M10 13Q26 10 39 12L45 16Q43 18 37 16Q23 13 10 16Z" fill="var(--trim,#88e6be)"/><path fill="white" d="M22 6v3q3 4 6 0V6l-1.6.7V9q-1.4 1.5-2.8 0V6.7Z"/>`,
 hats[5],hats[6],
 '<path fill="#253242" d="M10 13Q10 1 24 1Q39 1 40 13Z"/><path fill="#455566" d="M9.5 11Q25 8 40.5 11V16Q25 13 9.5 16Z"/><path fill="#e1dfd5" d="M22 10H28V14H22Z"/>',
 `<path d="M9 22V17C9 -3 41 -3 41 17V22" stroke="#131d29" stroke-width="2.6" fill="none"/>
 <path d="M8 18Q9 -1 25 2Q41 2 42 18" fill="none" stroke="#637584" stroke-width=".6"/>
 ${[0,1].map(i=>`<g transform="translate(${i*50} 0) scale(${i?-1:1} 1)"><rect x="7" y="18" width="6" height="12" rx="2.7" fill="#101620"/><rect x="5.8" y="19.3" width="4.3" height="9.4" rx="2" fill="#405368"/><path stroke="#baf37e" stroke-width=".85" d="M7.5 22v4"/></g>`).join('')}`,
 hats[9],hats[10],
 '<path fill="#132439" d="M10 15C8 -3 42 -3 40 15L40 24 36 25 35 15Q25 12 15 15L14 25 10 24Z"/><path fill="none" stroke="#47617a" stroke-width="2.6" d="M13 15Q12 7 19 5L18 12M23 4V12M28 4V12M32 5Q38 7 37 15"/><path stroke="#64edce" d="M10 17L14 16M36 16L40 17"/>',
 "<path fill=\"#263542\" d=\"M9 12L14 3H36L41 12L46 17H4Z\"/><path fill=\"#a4edd2\" d=\"M10 10H40L41 12H9Z\"/>",
 "<path fill=\"#802346\" d=\"M10 14Q0 3 22 3Q40 0 41 13L12 16Z\"/><path fill=\"#edc764\" d=\"M31 7H36L33 12Z\"/>",
 "<path fill=\"#c5fc36\" d=\"M9 13Q25 10 41 13V16Q25 14 9 16Z\"/><path fill=\"#203644\" d=\"M25 12L28 12L24 15H21Z\"/>",
 "<path fill=\"white\" d=\"M10 12H40L48 16H36L10 15Z\"/><path fill=\"#0568ad\" d=\"M11 13H40L43 14H11Z\"/>",
 "<path fill=\"#b83835\" d=\"M10 15Q12 2 25 3Q39 2 40 15Z\"/><path fill=\"white\" d=\"M9 12H41V16H9ZM22 3A3 3 0 1 0 28 3A3 3 0 1 0 22 3\"/>",
 "<path fill=\"#da9a45\" d=\"M4 14L12 11L16 3H34L38 11L46 14L43 16H7Z\"/><path fill=\"#c73236\" d=\"M13 9H37L38 12H12Z\"/>",
 "<path fill=\"#282731\" d=\"M11 12L9 1L21 7ZM39 12L41 1L29 7Z\"/><path fill=\"#f796aa\" d=\"M12 8L11 4L17 7ZM38 8L39 4L33 7Z\"/>",
 "<path fill=\"#243550\" d=\"M9 15Q9 1 25 1Q41 1 41 15V26H37V15H13V26H9Z\"/><path fill=\"#eac56c\" d=\"M23 1H27V15H23ZM9 19H13V22H9ZM37 19H41V22H37Z\"/>"
 ][f.hat]
 return cap?`<g transform="translate(25 0) scale(${wide} 1) translate(-25 0)">${cap}</g>`:''
}
function fittedGlasses(f){
 if(![1,2,6].includes(f.glasses))return eyewear(f.glasses)
 const sun=f.glasses===6,frame=sun?'#dfbc79':'#18212b'
 const x=f.shape===1?10:11.5
 return `<g stroke="${frame}" stroke-width=".82" fill="none" stroke-linecap="round">
 <path d="M${x} 21L14 21.5M23.6 22Q25 21 26.4 22M36 21.5L${50-x} 21"/>
 ${[19,31].map(cx=>`<rect x="${cx-4.7}" y="18.9" width="9.4" height="7.5" rx="${f.glasses===2?1.6:3.7}" fill="${sun?'#1a2e3a':'#d6f6ff18'}"/><path d="M${cx-2.4} 20.6l1.5 .8" stroke="#ffffff9c" stroke-width=".65"/>`).join('')}</g>`
}
// Il decoro resta dietro le spalle e si omette nelle miniature circolari.
function scenery(index){
 if(!index)return ''
 const motif=[
  '',
  '<path stroke="#9ca9bb" stroke-width="2" d="M9 49V23"/><rect x="2" y="15" width="14" height="10" rx="1" fill="#314052" stroke="#bac8cd"/>'+[5,9,13].map(x=>`<path stroke="#fffbd0" stroke-width="3" d="M${x} 17v2m0 2v2"/>`).join(''),
  '<path fill="#ffe38b" d="M14 12L2 31H9L5 44L19 25H12Z"/><path fill="#fff" d="M14 12L2 31H5Z"/>',
  '<path stroke="#ffd274" stroke-width="1.2" d="M13 46L8 20"/><path fill="#ffda86" d="M8 24Q4 19 7 14Q11 19 8 24M9 30Q3 29 2 22Q8 24 9 30M10 36Q4 35 3 29Q9 30 10 36M10 29Q8 23 14 20Q15 26 10 29M11 36Q10 30 16 27Q16 33 11 36"/>',
  '<path fill="none" stroke="#98ffda" stroke-linejoin="round" stroke-width="2" d="M10 19L4 25L10 31M16 18L12 32"/>',
  '<g transform="rotate(-20 10 30)"><path stroke="#bac8ce" stroke-width="3" d="M10 15V45"/><path stroke="#182233" stroke-width="6" d="M3 20H17M3 39H17"/><path stroke="#a6ecca" stroke-width="3" d="M5 16H15M5 43H15"/></g>',
  '<g transform="rotate(-13 10 33)"><path stroke="#cb894f" stroke-width="3" d="M10 26V50"/><ellipse cx="10" cy="22" rx="5" ry="8" fill="#edb77b"/><ellipse cx="10" cy="21" rx="3" ry="5" fill="#ce9157"/></g>',
  '<g fill="#ffda75"><path d="M10 12L12 18 18 18 13 22 15 28 10 24 5 28 7 22 2 18 8 18Z"/><path fill="#fff3c9" d="M13 30L15 35 19 37 15 39 13 44 11 39 7 37 11 35Z"/></g>',
  '<g fill="none" stroke-width="2.8"><path stroke="#ff668c" d="M14 9l2 5M3 32l4 4"/><path stroke="#6af0cd" d="M3 15l4 -3M11 28l4 -5M15 38l-3 6"/><path stroke="#fdd168" d="M6 22l1 5M17 31l-4 3"/></g>'
 ][index]
 const right=index===6?'<path fill="#d7e6eb" d="M7 15H14V29L12 32V48H9V32L7 29Z"/><path stroke="#63788d" d="M9 18V27M12 18V27"/>':motif
 return `<g class="scenery">${motif}<g transform="translate(74 0) scale(-1 1)">${right}</g></g>`
}
export function avatar(p,portrait=false){
 if(!p)return icon('people')
 if(!hasAvatar(p))return incognito(portrait)
 const i=p.look||0,bg=['#ffd68a','#b7dafa','#cdbafb','#b5debe','#ffc2a9','#a4dbdb'][i%6]
 const face=faceFor(p),skin=faceOptions.skin[2][face.skin],hair=faceOptions.hair[2][face.hair]
 const {shirt,extra}=outfit(face,portrait)
 const opening=`<svg class="avatar" viewBox="0 0 50 50" role="img" aria-label="Avatar">
 <rect width="50" height="50" fill="${[bg,"#7da1bd","#ffbf50","#dbbc75","#69caba","#8caa91","#e9ac90","#8473cd","#55b6af"][face.scene]}"/>

`
 const shape=['<rect x="12" y="8" width="26" height="30" rx="12"/>',
  '<ellipse cx="25" cy="23" rx="15" ry="15"/>',
  '<rect x="11" y="8" width="28" height="30" rx="7"/>',
  '<path d="M12 20Q12 6 25 7Q38 6 38 20L35 31L25 39L15 31Z"/>'][face.shape]
 const back=backHair[face.cut]
 const detail=hairDetail[face.cut]
 const covered=[1,2,3,4,7,9,11,12,13,16,17,19].includes(face.hat)
 const crop=face.hat===3?9:13
 const head=`${back?`<path fill="${hair}" d="${back}"/>`:''}<g fill="${skin}"><rect x="20" y="29" width="10" height="14" rx="4"/>${shape}<rect x="9" y="21" width="32" height="7" rx="3"/></g>
 <path fill="#502116" opacity=".13" d="M12 21Q15 36 29 36Q35 35 38 26Q36 39 25 38Q10 37 12 21"/>
 ${covered?`<svg x="0" y="${crop}" width="50" height="${50-crop}" viewBox="0 ${crop} 50 ${50-crop}" overflow="hidden">`:''}
 ${cuts[face.cut]?`<path fill="${hair}" d="${cuts[face.cut]}"/>`:''}
 ${detail?`<path d="${detail}" stroke="#fff" opacity=".23" stroke-width="1.25" fill="none" stroke-linecap="round"/>`:''}
 ${covered?'</svg>':''}
 ${beards[face.beard]?`<path fill="${hair}" d="${beards[face.beard]}"/>`:''}
 ${features(face,hair)}
 ${markKeys.filter(key=>face[key]).map(key=>marks[key](face.skin>=5)).join('')}
 ${fittedGlasses(face)}
 ${fittedHead(face)}
 ${mouths[face.mood]}`
 if(!portrait)return opening+head+`<g transform="translate(1 19) scale(.65 .48)">${shirt}${extra}</g>`+(face.captain?captainBand(false):'')+'</svg>'
 return `<svg class="portrait" width="74" height="66" viewBox="0 0 74 66" aria-hidden="true">
 ${scenery(face.scene)}
 ${shirt}
 <path d="M19 66L14 52L13 66M55 66L60 52L61 66" opacity=".16"/>
 <path d="M10 49L28 42M64 49L46 42M9 52L27 45M65 52L47 45" stroke="var(--trim)" stroke-width="1.25"/>
 <path d="M27 41L37 51L47 41" fill="var(--dark)" stroke="var(--trim)" stroke-width="2"/>
 ${face.captain?captainBand(true):''}
 <g transform="translate(12 0)">${head}</g>
 <path d="M32 37Q37 41 42 37V42L37 47L32 42" fill="${skin}"/>
 <path d="M32 37Q37 41 42 37L32 43" opacity=".16"/>
 ${extra}
 ${badge}
 <path d="M22 55L28 54L22 57" fill="none" stroke="var(--dark)" stroke-width="1.3"/>
 <path d="M22 55L28 54L22 57" fill="var(--trim)"/>
 </svg>`
}
export const jersey=(n,white)=>`<svg viewBox="0 0 46 41" width="42" aria-hidden="true">
 <path fill="${white?'#fff':'#181b20'}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" d="M15 2Q23 8 31 2L38 5L45 14L37 20L34 17V38Q23 40 12 38V17L9 20L1 14L8 5Z"/>
 <path fill="none" stroke="${white?'#586368':'#fff'}" stroke-width="2"  d="M16 3Q23 14 30 3M3 12l7 5M43 12l-7 5"/>
 <path opacity=".13" d="M12 17L15 13V34H31V13L34 17V38H12"/>
 <text x="23" y="28" fill="${white?'#141c22':'#fff'}" font-size="16"  font-family="Arial" font-weight="bold" text-anchor="middle">${n}</text></svg>`

// Disegna ogni alternativa sul giocatore corrente, mantenendo le altre scelte.
export function fitting(p,face,key){
 return faceOptions[key][1].map((label,index)=>
  `<button type="button" data-field="${key}" data-index="${index}" aria-pressed="${index===face[key]}">${avatar({...p,face:{...face,[key]:index}},true)}<span>${label}</span></button>`
 ).join('')
}
