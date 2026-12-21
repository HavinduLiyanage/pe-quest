/* Original trail marks, gear illustrations and interface glyphs (from the PE Quest design prototype). */
// Original trail marks, gear illustrations and interface glyphs.
export const glyphs: Record<string, string> = {
 sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
 cards:'<rect x="3" y="9" width="18" height="12" rx="2.3"/><path d="M5 6h14M8 3h8"/>',
 map:'<path d="M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15"/>',
 proof:'<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM13 2v7h7M8 15l2.5 2.5L16 12"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5 5-5"/>',
 date:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
 down:'<path d="m6 9 6 6 6-6"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m4.5 12 5 5 10-11"/>',flag:'<path d="M5 22V3c5-4 8 4 15 0v11c-7 4-10-4-15 0"/>',
 frost:'<path d="M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3.34 7l17.32 10M3.34 17 20.66 7M4 10.5 7.7 9 7 5.2m10 13.6-.7-3.8 3.7-1.5M4 13.5 7.7 15 7 18.8M17 5.2 16.3 9l3.7 1.5"/>',
 upload:'<path d="M3 15v4q0 2 2 2h14q2 0 2-2v-4M12 16V3m-5 5 5-5 5 5"/>',
 bolt:'<path fill="currentColor" d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
 info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5M12 8h.01"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 duet:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 6 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8m3 3q3 2 3 6"/>',
}
export const logo=`<svg viewBox="0 0 48 38" width="47" aria-hidden="true"><circle cx="34" cy="10" r="7.8" fill="#f35a2c"/><path fill="currentColor" d="M0 33 14 11l4 6L25 5l23 28H15l10-18-6 6-5-3-5 9 5-4-5 10zm26-18 6 12 6 1z"/></svg>`
export const portrait=`<svg aria-hidden="true" viewBox="0 0 50 50" width="40"><rect width="50" height="50" fill="#bad9e4"/><path d="M-1 51Q2 38 16 35l.5-21 17-3 3 22q11 5 16 19" fill="#19354a"/><path d="M18 36l1-8q-5-6 1-7l1-10 14 5-1 7 3 5-3 1-1 6-7 1-1 5" fill="#f5b979" stroke="#162e44" stroke-width="1.6"/><path d="M17 31Q6 23 13 14T34 9q6 4 3 8l-10 1-2 7h-2q-2-6-5-3t1 5" fill="#19354a"/><path d="M10 21Q7 6 22 4t16 11z" fill="#f8662b"/><path d="M9 19l29-6 1 5-30 6z" fill="#ef5322" stroke="#182e42" stroke-width="1.6"/><path d="M3 53l7-15 5-6 14 8 5-2 8 15" fill="#fb602b" stroke="#182e42" stroke-width="1.6"/><circle cx="31.5" cy="23" r="1.2"/><path d="M30.5 31l3 1" stroke="#132739"/></svg>`
export const art: Record<string, string>={
 learn:`<g transform="rotate(-10 36 36)"><path fill="#437faf" d="M10 16h32l17 8v39l-19-5-30 3z"/><path fill="#fff6d9" d="M10 14q14-3 26 6 10-8 25-4v39q-14-4-25 4-12-8-26-6z"/><path fill="#92c7ee" d="M36 20v39q-10-8-26-6V14q16-2 26 6z"/><path fill="none" stroke-width="1.6" d="M16 23q8 0 14 4m-14 3q8 0 14 4m-14 3q8 0 14 4m12-14q6-4 13-3m-13 10q6-4 13-3M42 41q6-4 11-3"/><path fill="#f15a2b" d="M46 16v20l4-4 4 2V15z"/></g>`,
 practice:`<g transform="rotate(7 36 36)"><rect x="11" y="9" width="48" height="53" rx="4" fill="#7cbba4"/><rect x="15" y="13" width="48" height="48" rx="3" fill="#fff9e4"/><path fill="#68b495" d="M15 24v-9q0-2 3-2h42q3 0 3 2v9z"/><path stroke-width="1.6" d="M15 35h48M15 47h48M29 25v36M47 25v36M20 18h2m4 0h2"/><path fill="#a5d7ae" d="M29 35h18v12H29z"/><path fill="#f9b742" d="M6 48 42 12l6 6-36 36-10 4z"/><path fill="#f57750" d="m42 12 4-4q2-2 4 0l3 3q1 1-1 3l-4 4z"/><path fill="#fff" d="m6 48 6 6-10 4z"/></g>`,
 earn:`<path fill="#eda42d" d="M22 16H7q2 23 20 21m23-21h15Q63 39 46 37"/><path fill="#fff3d1" d="M23 22H14q4 10 12 10m23-10h9q-4 10-12 10"/><path fill="#ffbd47" d="M19 11h34q0 29-14 33v7l8 5H25l8-5v-7Q18 39 19 11Z"/><path d="M25 16q0 13 4 17" stroke="#fff6d7" stroke-width="3"/><path d="M24 55h24l3 8H21Z" fill="#ef6632"/><path d="m36 18 2.6 5.3 6 .7-4.4 4.1 1 6-5.2-2.8-5.2 2.8 1-6L27 24l6.4-.7Z" fill="#fff6d7" stroke-width="1.6"/>`,
 fire:`<path d="M21 32q9-9 8-26 17 7 17 29 7-5 8-13c23 38-12 50-30 41Q2 52 17 23Z" fill="#ff6631"/><path d="M34 34q-1 8-8 16-6 14 9 16 19-2 8-18l-3 5q2-8-6-19" fill="#ffcd54" stroke-width="1.6"/>`,
 goal:`<circle cx="33" cy="39" r="28" fill="#fb7047"/><circle cx="33" cy="39" r="20" fill="#fff6e3"/><circle cx="33" cy="39" r="12" fill="#fb7047"/><circle cx="33" cy="39" r="4" fill="#fff6e3"/><path d="M33 39 54 18" stroke-width="4"/><path d="M49 23V14L60 4v9h9L58 23Z" fill="#9fcfee"/>`,
 level:`<path fill="#173b57" d="M36 3 64 19v34L36 69 8 53V19Z"/><path fill="#a4d3ed" stroke="#fff1c9" d="M36 9 59 22v28L36 63 13 50V22Z"/><circle cx="43" cy="26" r="7" fill="#ff652f" stroke="none"/><path fill="#386e9b" d="m14 48 13-19 6 8 5-6 20 18-22 13z"/><path fill="#fff7df" d="m20 39 7-10 6 8-5-2-2 4-2-3z"/><path stroke="#fff2cf" d="M30 51h12"/></svg>`.replace('</svg>',''),
}
export const patch=`<svg class="patch" aria-hidden="true" viewBox="0 0 192 148" fill="none" stroke="#15344a" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
 <path stroke="#e65629" d="m21 41 8 5m-18 19 10 1m2 25-6 3m146-47 9-6m-2 24 12-2m-15 26 7 4"/>
 <path fill="#ee5a2a" d="m68 81-26 49 20-3 9 16 27-49m27-11 24 47-19-3-9 16-26-49"/>
 <circle fill="#ffbd50" cx="96" cy="65" r="57"/>
 <circle fill="#194367" cx="96" cy="65" r="49"/>
 <circle cx="96" cy="65" r="53" stroke="#fff5cd" stroke-dasharray="2 4" stroke-width="1.5"/>
 <circle fill="#f47539" cx="112" cy="49" r="13" stroke="none"/>
 <path fill="#93c8e5" d="M55 84 88 38l18 25 9-9 22 30Z"/>
 <path fill="#fff4d5" d="m71 62 17-24 18 25-13-7-6 9-5-8Z"/>
 <path fill="#fff4d5" stroke-width="2" d="m83 79 11 10 17-19 7 6-24 26-18-16z"/>
 <path stroke="#ffdd86" d="M68 46v-6m-3 3h6m55 50v-6m-3 3h6"/>
</svg>`
export const ridge=`<svg viewBox="0 0 290 100" aria-hidden="true" class="ridge">
 <circle cx="156" cy="43" r="19" fill="#f56a39"/>
 <path fill="#b2d5e6" d="M4 91 75 58 98 66 138 47 207 91Z"/>
 <path fill="#78add0" d="M98 91 144 67 193 27 228 65 241 55 286 91Z"/>
 <path fill="#4078a1" d="M193 27 228 65 241 55 286 91H176L209 72 184 58 202 61Z"/>
 <path fill="#fffdf2" d="m161 53 32-26 21 23-17-9 3 10-11-9-15 13 3-9z"/>
 <path stroke="#214361" stroke-width="2" d="M193 27V3"/>
 <path fill="#ef5622" d="M194 3 217 9 194 16Z"/>
 <path fill="#224866" d="M0 92Q59 60 115 81T231 76L262 79 290 92"/>
 <path fill="none" stroke="#f9e8bd" stroke-width="2" stroke-dasharray="4 4" d="M39 87Q65 74 118 86T189 79L177 66 190 52"/>
 <path fill="#18384e" d="m35 81 9-16h-6l10-16 10 16h-6l8 16zM238 81l8-12h-5l8-14 9 14h-5l9 16zm15 2 8-16h-5l10-18 10 18h-6l12 23Z"/>
 <path stroke="#315771" fill="none" stroke-width="2" stroke-linecap="round" d="M87 39q5-1 7 3 0-5 6-6m4-11q5 0 7 4 1-5 7-5"/>
</svg>`
