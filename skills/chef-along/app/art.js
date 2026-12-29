// Pictures for the kitchen things emojis don't have. A recipe uses one by name, like ":sieve:",
// anywhere an emoji could go. Each is drawn on a 64 by 64 square, with soft shading and no
// outlines, so it looks at home beside an emoji.
;(function (root) {
const lin = (id, a, b, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const rad = (id, a, b, cx = .35, cy = .3, r = .8) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`
const dots = (list, fill, r = 1.3) => list.map(([x, y, s = r]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${fill}"/>`).join('')
const label = (x, y, t, size, len, fill) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fill}">${t}</text>`
const bottle = (a, b, paper, cap, word, ink, len) => `<defs>${lin('b', a, b, 0, 0, 1, .3)}${lin('p', paper, '#e9d9b4', 0, 0, 1, 0)}</defs><path d="M26 10V17C26 22 16 23 16 32V56Q16 62 22 62H42Q48 62 48 56V32C48 23 38 22 38 17V10Z" fill="url(#b)"/>
    <rect x="16" y="34" width="32" height="18" fill="url(#p)"/><path d="M16 36.5H48M16 49.5H48" stroke="${cap}" stroke-width="1.7"/>${label(32, 46, word, 8.2, len + 3, ink)}<rect x="24" y="2" width="16" height="10" rx="2.5" fill="${cap}"/><path d="M27.5 4V10M31 4V10" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/><path d="M20.5 31C21 27.5 24 26 27 24.5M20.5 54V57" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/>`
const bag = (a, b, band, word, ink, powder) => `<defs>${lin('b', a, b, 0, 0, 1, 1)}</defs><path d="M15 11H49L52 19V55Q52 58 49 58H15Q12 58 12 55V19Z" fill="url(#b)"/><path d="M15 5.5H49V13Q49 15 47 15H17Q15 15 15 13Z" fill="${band}"/><path d="M15 9.5H49" stroke="#fff" stroke-width="1.3" stroke-dasharray="2.5 2" opacity=".7"/><rect x="12" y="27" width="40" height="16" fill="${band}"/>${label(32, 39.2, word, 11.5, 34, ink)}
    <path d="M17 20V24M17 47V53" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/><path d="M33 61C34 55 40 52 46 52S60 55 62 61Q62 62.5 60 62.5H35Q33 62.5 33 61Z" fill="${powder}"/><path d="M40 57C42 55.5 45 55 47 55" stroke="#d5dbe6" stroke-width="1.5" stroke-linecap="round" fill="none"/>${dots([[29, 61], [54, 50], [58, 52.5, 1]], powder)}`
const heap = (a, b, hi, lo) => `<defs>${rad('b', a, b, .4, .2, .9)}</defs><path d="M3 51C8 45 12 41 17 32C22 23 27 14 33 14S43 23 47 31C51 39 56 44 61 51C62 55 58 57 32 57S2 55 3 51Z" fill="url(#b)"/>${dots([[31, 20], [27, 27, 1.7], [36, 26], [22, 35], [32, 34, 1.6], [42, 34], [17, 44, 1.6], [27, 43], [37, 43, 1.8], [48, 45], [32, 51], [12, 51], [54, 51, 1.5]], hi, 1.4)}${dots([[34, 30], [28, 38], [39, 39], [22, 48], [43, 50], [32, 47], [50, 50]], lo, 1.2)}${dots([[3, 58], [61, 58], [9, 60, 1.1], [55, 60.5, 1.1]], b)}`
const box = (a, b, side, one, two, ink) => `<defs>${lin('b', a, b)}</defs><path d="M46 13 55 9V52L46 59Z" fill="${side}"/><path d="M10 13 19 8H55L46 13Z" fill="#fff3cf"/><rect x="10" y="13" width="36" height="46" rx="1.5" fill="url(#b)"/><path d="M10 26C22 20 34 32 46 26V48C34 54 22 42 10 48Z" fill="${ink === '#fff' ? '#d8432f' : '#fffdf5'}"/>${label(28, 35.5, one, 8.8, 29, ink)}${label(28, 44.2, two, 8.8, 29, ink)}<path d="M14 17V22" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`
const lid = (a, b) => `<defs>${lin('l', a, b)}</defs><rect x="14" y="5" width="36" height="12" rx="3.5" fill="url(#l)"/><path d="M19 8V14M24 8V14M29 8V14M34 8V14M39 8V14M44 8V14" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>`
const shaker = () => `<defs>${lin('l', '#f4f6fb', '#8d98af')}</defs><path d="M15 17V11Q15 3 24 3H40Q49 3 49 11V17Z" fill="url(#l)"/>${dots([[24, 8], [32, 7], [40, 8], [28, 12], [36, 12]], '#4d586f', 1.4)}`
const jar = (a, b, top, paper = '', inside = '') => `<defs>${lin('j', a, b)}</defs><path d="M17 15H47V19Q53 21 53 27V55Q53 62 46 62H18Q11 62 11 55V27Q11 21 17 19Z" fill="#dff1fb"/><path d="M14.5 28Q23 25 32 28T49.5 28V54.5Q49.5 58.5 45.5 58.5H18.5Q14.5 58.5 14.5 54.5Z" fill="url(#j)"/>${inside}${paper && `<rect x="19" y="29" width="26" height="24" rx="4" fill="#fff6e0"/>${paper}`}<path d="M16.5 25V50" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>${top}`
const roll = (a, b, sheet, end, marks = '') => `<defs>${lin('r', a, b)}${lin('s', a, sheet)}</defs><path d="M10 20H54V53L49 57 43 53 37 57 32 53 26 57 21 53 15 57 10 53Z" fill="url(#s)"/>${marks}<path d="M10 24H54V29H10Z" fill="${end}" opacity=".35"/><rect x="5" y="7" width="54" height="18" rx="9" fill="url(#r)"/><ellipse cx="55" cy="16" rx="5" ry="9" fill="${sheet}"/><ellipse cx="55" cy="16" rx="2.5" ry="4.7" fill="${end}"/><path d="M12 11.5H45" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".95"/>`

const DRAWN = {
  sieve: { name: 'Sieve', art: `<defs>${lin('rim', '#f4f6fb', '#8f98ad')}${lin('bowl', '#dfe4ef', '#8d97ae', 0, 0, 1, 1)}${lin('in', '#7e89a3', '#b9c1d2')}${lin('h', '#ff7a6b', '#c92f45')}
    <pattern id="m" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H3.4M0 0V3.4" stroke="#5f6a85" stroke-width=".9" opacity=".75"/></pattern></defs>
    <path d="M44 22 58.5 11.5" stroke="#aab2c4" stroke-width="4" stroke-linecap="round"/><path d="M49 18.3 59 11" stroke="url(#h)" stroke-width="7" stroke-linecap="round"/><path d="M50 16.2 57.5 10.7" stroke="#ffb3a5" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>
    <path d="M5 25C5 41 14 50 26 50S47 41 47 25Z" fill="url(#bowl)"/><path d="M5 25C5 41 14 50 26 50S47 41 47 25Z" fill="url(#m)"/>
    <path d="M10 33C12 41 17 46 23 47.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/>
    <ellipse cx="26" cy="24" rx="22" ry="8.4" fill="url(#rim)"/><ellipse cx="26" cy="24.4" rx="18.6" ry="6" fill="url(#in)"/><ellipse cx="26" cy="24.4" rx="18.6" ry="6" fill="url(#m)"/>
    <path d="M9 21.5C13 17.6 22 16.6 28 16.9" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    ${dots([[18, 55], [24, 58, 1.7], [30, 54.5, 1.1], [34, 58.5], [26, 53.5, 1], [21, 60.5, 1]], '#fff')}` },

  tray: { name: 'Baking tray', art: `<defs>${lin('o', '#d5dbe8', '#7f889d')}${lin('i', '#6f7990', '#a3acc0')}${lin('s', '#6d768b', '#4d566b')}</defs>
    <path d="M12.5 17H51.5Q55 17 56 20.4L62 43Q63 48 58 48H6Q1 48 2 43L8 20.4Q9 17 12.5 17Z" fill="url(#s)" transform="translate(0 3)"/>
    <path d="M12.5 17H51.5Q55 17 56 20.4L62 43Q63 48 58 48H6Q1 48 2 43L8 20.4Q9 17 12.5 17Z" fill="url(#o)"/>
    <path d="M15 20.6H49Q51.3 20.6 52 23L56.6 40.8Q57.4 44 54.2 44H9.8Q6.6 44 7.4 40.8L12 23Q12.7 20.6 15 20.6Z" fill="url(#i)"/>
    <path d="M12.7 23Q13.3 20.6 15 20.6H49Q51.3 20.6 52 23L52.5 25H12.1Z" fill="#4f586e" opacity=".55"/>
    <path d="M22 26 14 41H21L28.5 26ZM32 26 25.5 41H28.5L34.5 26Z" fill="#fff" opacity=".28"/>
    <path d="M11.5 18.7Q12 18.2 13 18.2H51" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".9"/>` },

  yeast: { name: 'Yeast', art: `<defs>${lin('p', '#ffd65c', '#f0962e', 0, 0, .5, 1)}${lin('b', '#e8533f', '#b92c3f')}${rad('g', '#d9a86a', '#9a6433')}</defs>
    <g transform="rotate(-9 30 30)"><path d="M13 7H36L46 16V50Q46 53 43 53H13Q10 53 10 50V10Q10 7 13 7Z" fill="url(#p)"/><path d="M36 7 46 16 38.5 17.5Z" fill="#fff3cf"/>
    <path d="M10 10Q10 7 13 7H36L37 11H10ZM10 49H46V50Q46 53 43 53H13Q10 53 10 50Z" fill="#c9701c" opacity=".45"/>
    <rect x="10" y="22" width="36" height="15" fill="url(#b)"/><text x="28" y="33.3" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="10.5" text-anchor="middle" textLength="31" lengthAdjust="spacingAndGlyphs" fill="#fff">YEAST</text>
    <path d="M14 14V20M14 40V46" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/><circle cx="26" cy="44" r="2.6" fill="#fff" opacity=".75"/><circle cx="32.5" cy="42.5" r="1.7" fill="#fff" opacity=".75"/><circle cx="31" cy="46.3" r="1.1" fill="#fff" opacity=".75"/></g>
    <path d="M34 59.5C36 52 43 48.5 49 48.5S61 53 62 59.5Q62 61.5 59.5 61.5H36.5Q33.5 61.5 34 59.5Z" fill="url(#g)"/>
    ${dots([[42, 54], [47, 51.5], [52, 53], [56, 56.5], [46, 57], [51, 58], [39.5, 58.5]], '#e9c492', 1.4)}${dots([[44.5, 55.5], [49.5, 55], [54, 59], [43, 59.5]], '#80502a', 1.1)}${dots([[30, 60.5], [51, 45], [46, 46.5, 1]], '#b57d45', 1.4)}` },

  // ── tools ──
  zester: { name: 'Zester', art: `<defs>${lin('st', '#f2f5fb', '#9ba5ba', 0, 0, 1, 0)}${lin('h', '#ff7a6b', '#c22b42', 0, 0, 1, 0)}</defs><g transform="rotate(42 32 32)">
    <rect x="24.5" y="-3" width="15" height="42" rx="4" fill="url(#st)"/><rect x="26.8" y="0" width="10.4" height="36" rx="2" fill="#c5cddd"/>
    ${[3, 8, 13, 18, 23, 28, 33].map((y, i) => [29, 32, 35].map(x => `<path d="M${x - 1.5 + (i % 2) * .6} ${y}q1.2 2 2.4 0" stroke="#59647d" stroke-width="1.5" stroke-linecap="round" fill="none"/>`).join('')).join('')}
    <path d="M26 0V37" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/><rect x="26" y="37" width="12" height="29" rx="6" fill="url(#h)"/><path d="M29.5 43V58" stroke="#ffb9ac" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="61.5" r="1.8" fill="#7d1830"/></g>` },

  grater: { name: 'Grater', art: `<defs>${lin('f', '#eef1f8', '#a4aec2')}${lin('sd', '#9aa4ba', '#6f7a92')}${lin('h', '#ff7a6b', '#c22b42')}</defs>
    <path d="M22 15C22 3 42 3 42 15" stroke="url(#h)" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M39 14H45L56 54 47 60Z" fill="url(#sd)"/><path d="M18 14H40Q41.5 14 41.8 15.5L48 58Q48.3 60.5 46 60.5H10Q7.7 60.5 8 58L16.2 15.5Q16.5 14 18 14Z" fill="url(#f)"/>
    ${[[23, 21, 3], [20.5, 29, 4], [18.5, 37, 5], [17, 46, 5]].map(([x, y, n]) => Array.from({ length: n }, (_, i) => { const w = (56 - 2 * x) / Math.max(1, n - 1); return `<path d="M${(x + i * w - 1.5).toFixed(1)} ${y}q2 3.8 4 0" fill="#5b667f"/>` }).join('')).join('')}
    <path d="M8.6 55H47.7L48 58Q48.3 60.5 46 60.5H10Q7.7 60.5 8 58Z" fill="#7b869e" opacity=".5"/><path d="M18.5 17 11.5 52" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>` },

  whisk: { name: 'Whisk', art: `<defs>${lin('h', '#ff7a6b', '#c22b42', 0, 0, 1, 0)}${lin('w', '#ffffff', '#8c97ae', 0, 0, 1, 0)}</defs><g transform="rotate(38 32 32)" fill="none">
    <path d="M32 38C14 24 16-3 32-3S50 24 32 38Z" stroke="#7f8aa2" stroke-width="2.8"/><path d="M32 38C14 24 16-3 32-3S50 24 32 38Z" stroke="url(#w)" stroke-width="1.9"/>
    <path d="M32 38C21 24 23-2.5 32-2.5S43 24 32 38Z" stroke="#7f8aa2" stroke-width="2.6"/><path d="M32 38C21 24 23-2.5 32-2.5S43 24 32 38Z" stroke="url(#w)" stroke-width="1.7"/><path d="M32 38V-3" stroke="#e9edf6" stroke-width="2"/>
    <rect x="28.5" y="33" width="7" height="8" rx="2" fill="#a9b3c7"/><rect x="27" y="39" width="10" height="28" rx="5" fill="url(#h)"/><path d="M30 44V59" stroke="#ffb9ac" stroke-width="2" stroke-linecap="round"/></g>` },

  mixer: { name: 'Hand mixer', art: `<defs>${lin('b', '#7fe3d4', '#249c9b')}${lin('h', '#5fd0c4', '#1c8587')}${lin('w', '#f4f7fc', '#8792aa', 0, 0, 1, 0)}</defs>
    <path d="M15 24C14 9 21 7 29 7H43C52 7 53 15 49 22" stroke="url(#h)" stroke-width="6.5" stroke-linecap="round" fill="none"/><rect x="25" y="3.5" width="9" height="5" rx="2.5" fill="#ffd65c"/>
    ${[22, 39].map(x => `<path d="M${x} 36V61" stroke="#8792aa" stroke-width="2.6" stroke-linecap="round"/><path d="M${x} 43C${x - 9} 46 ${x - 8} 60 ${x} 61S${x + 9} 46 ${x} 43Z" fill="none" stroke="url(#w)" stroke-width="2.4"/>`).join('')}
    <path d="M14 19H47Q60 20 60 29T47 39H17Q5 39 5 29T14 19Z" fill="url(#b)"/><path d="M13 23.5H43" stroke="#d8fff7" stroke-width="2.4" stroke-linecap="round" opacity=".9"/><circle cx="50" cy="29" r="4.2" fill="#17696f"/><circle cx="50" cy="29" r="2" fill="#ffd65c"/><path d="M12 31H24M12 34.5H20" stroke="#17696f" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>` },

  blender: { name: 'Blender', art: `<defs>${lin('g', '#e9f7ff', '#a5cfe6')}${lin('s', '#c8ec7a', '#6fae35')}${lin('b', '#ff7a6b', '#b8283f')}</defs>
    <path d="M44 16H52Q56 16 55.5 20L53 33Q52.5 36 49 36H43" stroke="#d6ecf7" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M15 9H46L42 43H19Z" fill="url(#g)" opacity=".93"/><path d="M16.7 23C22 20 27 26 32 23S41 21 44.3 23L42 43H19Z" fill="url(#s)"/>
    ${dots([[25, 30, 1.5], [34, 34, 2], [29, 38, 1.2], [37, 28, 1.3]], '#eaffb8')}<path d="M19 13 21.5 38" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
    <rect x="13" y="5" width="35" height="6" rx="3" fill="#4b5470"/><rect x="25" y="1.5" width="11" height="5" rx="2.5" fill="#6b7592"/><path d="M19 42H42L47 57Q48 62 43 62H18Q13 62 14 57Z" fill="url(#b)"/><circle cx="30.5" cy="52" r="4.6" fill="#fff"/><path d="M30.5 52V48.5" stroke="#b8283f" stroke-width="1.8" stroke-linecap="round"/><path d="M20 46 18 55" stroke="#ffb9ac" stroke-width="2" stroke-linecap="round"/>` },

  'measuring-cup': { name: 'Measuring cups', art: `<defs>${lin('p', '#fbfdff', '#aab4c8')}${lin('b', '#8bb8ff', '#3b66d6')}</defs>
    <rect x="36" y="21" width="27" height="8" rx="4" fill="url(#b)"/><circle cx="58" cy="25" r="1.9" fill="#fff"/><path d="M4 21H42L38.500 48Q38 52 34 52H12Q8 52 7.500 48Z" fill="url(#p)"/><ellipse cx="23" cy="21" rx="19" ry="5.500" fill="#7985a0"/><path d="M5.500 21.500C10 12 17 9.500 23 9.500S36 12 40.500 21.500C36 25.500 10 25.500 5.500 21.500Z" fill="#fff4dc"/><path d="M12 17C15 13.500 19 12.500 23 12.500" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>
    <path d="M10 29 12 45" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>${label(24, 43, '1 cup', 10, 26, '#2c4fae')}` },

  scale: { name: 'Kitchen scale', art: `<defs>${lin('p', '#fbfdff', '#aab4c8')}${lin('b', '#8bb8ff', '#3b66d6')}</defs>
    <path d="M9 30H55L60 53Q61 58 56 58H8Q3 58 4 53Z" fill="url(#b)"/><path d="M9 30H55L56 34.5H8Z" fill="#2c4fae" opacity=".5"/><ellipse cx="32" cy="24.5" rx="29" ry="8.5" fill="#7985a0"/><ellipse cx="32" cy="22" rx="29" ry="8.5" fill="url(#p)"/><ellipse cx="32" cy="21.5" rx="22" ry="5.6" fill="#dfe5f0"/>
    <path d="M9 20C14 16.5 22 15.5 30 15.3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"/><rect x="16" y="39" width="32" height="14" rx="3" fill="#1d2b4a"/>${label(32, 50, '240 g', 11, 24, '#a8f5b0')}` },

  oven: { name: 'Oven', art: `<defs>${lin('b', '#f5f7fc', '#a7b1c6')}${rad('w', '#ffe27a', '#f0642f', .5, .75, .8)}</defs>
    <rect x="6" y="4" width="52" height="54" rx="6" fill="url(#b)"/><rect x="11" y="57" width="8" height="4.5" rx="1.5" fill="#5b667f"/><rect x="45" y="57" width="8" height="4.5" rx="1.5" fill="#5b667f"/><path d="M6 10Q6 4 12 4H52Q58 4 58 10V17H6Z" fill="#59647f"/>
    ${[15, 24, 40, 49].map(x => `<circle cx="${x}" cy="10.5" r="3.3" fill="#e9edf6"/><path d="M${x} 10.5V8" stroke="#c22b42" stroke-width="1.5" stroke-linecap="round"/>`).join('')}<rect x="28" y="8" width="8" height="5" rx="1.2" fill="#1d2b4a"/>
    <rect x="12" y="21" width="40" height="4" rx="2" fill="#6f7a92"/><rect x="12" y="29" width="40" height="24" rx="4" fill="#3a2430"/><rect x="14.5" y="31.5" width="35" height="19" rx="2.5" fill="url(#w)"/><path d="M15 43H49M22 43V44M42 43V44" stroke="#7b2c1c" stroke-width="1.6"/><path d="M22 42.5C22 35 42 35 42 42.5Z" fill="#a85a26"/><path d="M27 38 28.5 40.5M32 37 33 40M37 38 37.5 40.5" stroke="#f3bd74" stroke-width="1.5" stroke-linecap="round"/><path d="M18 34 16.8 39" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>` },

  'rolling-pin': { name: 'Rolling pin', art: `<defs>${lin('w', '#ffd9a0', '#c17a3c')}${lin('h', '#ff7a6b', '#b8283f')}</defs><g transform="rotate(-38 32 32)"><rect x="-6" y="27.5" width="16" height="9" rx="4.5" fill="url(#h)"/><rect x="54" y="27.5" width="16" height="9" rx="4.5" fill="url(#h)"/><rect x="6" y="20.5" width="52" height="23" rx="6" fill="url(#w)"/>
    <path d="M12 25H51" stroke="#fff1d6" stroke-width="3" stroke-linecap="round" opacity=".9"/><path d="M14 33C22 31 28 35 36 33M40 37C45 36 48 37 51 36M16 39C20 38 24 39 28 38.5" stroke="#a7612c" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".7"/></g>` },

  colander: { name: 'Colander', art: `<defs>${lin('b', '#ff8f7d', '#c22b42', 0, 0, .6, 1)}${lin('i', '#9e2238', '#e05860')}</defs><path d="M5 27H1.5Q-.500 27 .500 30L2 33Q3 35 6 35M59 27H62.5Q64.5 27 63.5 30L62 33Q61 35 58 35" stroke="#c22b42" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 55H42L45 61H19Z" fill="#9e2238"/>
    <path d="M5 26C5 45 16 57 32 57S59 45 59 26Z" fill="url(#b)"/><ellipse cx="32" cy="25" rx="28" ry="9" fill="#ffb0a1"/><ellipse cx="32" cy="25.6" rx="24.5" ry="6.7" fill="#a62840"/>
    ${dots([[15, 38], [23, 40.5], [32, 41.5], [41, 40.5], [49, 38], [20, 47], [28, 49.5], [36, 49.5], [44, 47]], '#7d1830', 1.9)}<path d="M10 36C12 43 16 48 20 51" stroke="#ffd3ca" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/><path d="M9 22C15 18.5 22 17.3 30 17" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none"/>` },

  spatula: { name: 'Spatula', art: `<defs>${lin('r', '#ff8f7d', '#c22b42', 0, 0, 1, 1)}${lin('w', '#ffd9a0', '#b9733a', 0, 0, 1, 0)}</defs><g transform="rotate(40 32 32)"><rect x="28.5" y="24" width="7" height="44" rx="3.5" fill="url(#w)"/><path d="M30.5 34V60" stroke="#fff1d6" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><path d="M22 4Q22-4 31-4H38Q43-4 43 1V21Q43 28 36 28H28Q22 28 22 22Z" fill="url(#r)"/><path d="M26.5 4V20" stroke="#ffd3ca" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="63" r="1.5" fill="#7a4319"/></g>` },

  brush: { name: 'Pastry brush', art: `<defs>${lin('w', '#ffd9a0', '#b9733a', 0, 0, 1, 0)}${lin('b', '#fff6df', '#e0b36c')}</defs><g transform="rotate(218 32 32)"><rect x="28" y="-4" width="8" height="38" rx="4" fill="url(#w)"/><path d="M30.5 4V26" stroke="#fff1d6" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M23 46H41L44 64Q38 68 32 66T20 64Z" fill="url(#b)"/><path d="M26 48 24.5 62M30 48V63M34 48V63M38 48 39.5 62" stroke="#c08f4b" stroke-width="1.2" stroke-linecap="round" opacity=".7"/><path d="M20.8 59.5H43.2L44 64Q38 68 32 66T20 64Z" fill="#f2a62c" opacity=".85"/><rect x="21.5" y="32" width="21" height="15" rx="3" fill="#a9b3c7"/><path d="M22 36.5H42M22 42.5H42" stroke="#6f7a92" stroke-width="1.3"/></g>` },

  // ── pans and wraps ──
  rack: { name: 'Cooling rack', art: `<defs>${lin('w', '#ffffff', '#8c97ae')}</defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 49V55M59 49V55M13 21V25M51 21V25" stroke="#6f7a92" stroke-width="3.4"/>
    <path d="M12 21H52L60 48H4Z" stroke="#6f7a92" stroke-width="5"/><path d="M17.7 21 12 48M23.4 21 20 48M29.1 21 28 48M34.9 21 36 48M40.6 21 44 48M46.3 21 52 48" stroke="#76819a" stroke-width="3"/><path d="M9.8 28.5H54.2M7.3 37.5H56.7" stroke="#76819a" stroke-width="3"/>
    <path d="M12 21H52L60 48H4Z" stroke="url(#w)" stroke-width="3"/><path d="M17.7 21 12 48M23.4 21 20 48M29.1 21 28 48M34.9 21 36 48M40.6 21 44 48M46.3 21 52 48M9.8 28.5H54.2M7.3 37.5H56.7" stroke="#e6ebf5" stroke-width="1.6"/></g>` },

  dish: { name: 'Baking dish', art: `<defs>${lin('o', '#7cc4ff', '#2f6fd0')}${lin('i', '#dff0ff', '#9cc9ef')}</defs><path d="M3 31Q-1 31 0 35L1 38Q2 41 6 41M61 31Q65 31 64 35L63 38Q62 41 58 41" stroke="#2f6fd0" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M4 26H60L55 50Q54 55 49 55H15Q10 55 9 50Z" fill="url(#o)"/><path d="M13 14H51Q54 14 55 16.5L61 27Q62 31 58 31H6Q2 31 3 27L9 16.5Q10 14 13 14Z" fill="#b9e0ff"/><path d="M15 17H49Q51 17 52 19L56 26Q57 28.5 54 28.5H10Q7 28.5 8 26L12 19Q13 17 15 17Z" fill="url(#i)"/><path d="M15 17H49Q51 17 52 19L53 21H11L12 19Q13 17 15 17Z" fill="#5b9bd8" opacity=".6"/><path d="M12 36 15 48" stroke="#d6eeff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>` },

  'cake-pan': { name: 'Cake pan', art: `<defs>${lin('o', '#dfe5f0', '#7f8aa2', 0, 0, 1, 0)}${lin('i', '#8a95ad', '#c3cbda')}</defs><path d="M4 26V42C4 50 16 56 32 56S60 50 60 42V26Z" fill="url(#o)"/><path d="M10 34V44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><ellipse cx="32" cy="26" rx="29.5" ry="12.5" fill="#f1f4fa"/><ellipse cx="32" cy="27" rx="25.5" ry="9.8" fill="url(#i)"/><path d="M8 28.5C12 34 22 36.8 32 36.8S52 34 56 28.5C50 33 41 34 32 34S14 33 8 28.5Z" fill="#fff" opacity=".35"/><path d="M12 19C18 15.5 25 14.6 31 14.5" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none"/>` },

  'loaf-pan': { name: 'Loaf pan', art: `<defs>${lin('o', '#aab4c8', '#667189')}${lin('i', '#525d76', '#8893ab')}</defs><path d="M4 24H60L55 49Q54 53 50 53H14Q10 53 9 49Z" fill="url(#o)"/><path d="M12 14H52L62 25Q63 28.5 59 28.5H5Q1 28.5 2 25Z" fill="#e6ebf5"/><path d="M14.5 17H49.5L56 25.5H8Z" fill="url(#i)"/><path d="M14.5 17H49.5L51.5 19.5H12.5Z" fill="#3a445b" opacity=".6"/><path d="M12 34 15 46M19 34 20.5 43" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>` },

  'muffin-tin': { name: 'Muffin tin', art: `<defs>${lin('o', '#e3e8f2', '#8e99b0')}${lin('i', '#525d76', '#97a2b9')}</defs><path d="M12 14H52Q55 14 56 17L62 47Q63 52 58 52H6Q1 52 2 47L8 17Q9 14 12 14Z" fill="#667189" transform="translate(0 3.5)"/><path d="M12 14H52Q55 14 56 17L62 47Q63 52 58 52H6Q1 52 2 47L8 17Q9 14 12 14Z" fill="url(#o)"/>
    ${[[18, 24, 6.6, 5], [32, 24, 6.6, 5], [46, 24, 6.6, 5], [15.5, 41, 7.6, 6.2], [32, 41, 7.6, 6.2], [48.5, 41, 7.6, 6.2]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a + .9}" ry="${b + .8}" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#i)"/><ellipse cx="${x}" cy="${y + b * .45}" rx="${a * .62}" ry="${b * .4}" fill="#c3cbda"/>`).join('')}` },

  pot: { name: 'Pot with a lid', art: `<defs>${lin('b', '#ff7f6e', '#b8283f')}${lin('l', '#ff9d8c', '#d43f4d')}</defs><path d="M7 34H3.5Q1 34 1 37T4 41H8M57 34H60.5Q63 34 63 37T60 41H56" stroke="#a02238" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M7 27H57V48Q57 59 46 59H18Q7 59 7 48Z" fill="url(#b)"/><path d="M7 27H57V32H7Z" fill="#7d1830" opacity=".4"/>
    <path d="M7 26C9 15 20 12 32 12S55 15 57 26Q57.5 28.5 55 28.5H9Q6.5 28.5 7 26Z" fill="url(#l)"/><path d="M14 21.5C18 17.5 24 16.3 29 16" stroke="#ffdcd4" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M29 12V9H35V12" fill="#8c97ae"/><rect x="25" y="4" width="14" height="6" rx="3" fill="#e9edf6"/><path d="M13 37V47" stroke="#ffc3b8" stroke-width="3" stroke-linecap="round" opacity=".9"/>` },

  parchment: { name: 'Parchment paper', art: roll('#fff6df', '#dcb987', '#f7e3bd', '#b98d58') },
  foil: { name: 'Foil', art: roll('#f6f9ff', '#99a4ba', '#dbe2ee', '#76819a', '<path d="M10 31 24 36 18 44 10 41ZM54 30 40 35 46 45 54 42ZM26 46 36 42 40 52 30 54Z" fill="#aab4c8" opacity=".55"/><path d="M24 36 40 35 36 42 26 46 18 44ZM46 45 54 42V50L48 55Z" fill="#fff" opacity=".7"/>') },

  // ── bowls and dough ──
  dough: { name: 'Dough', art: `<defs>${rad('d', '#fffaf0', '#e7c08a', .36, .2, .95)}${lin('f', '#fffdf6', '#f0d3a4')}</defs><ellipse cx="32" cy="52" rx="31" ry="6" fill="#fff" opacity=".9"/><path d="M3 43C2 33 9 25 21 24C32 20 52 22 58 31C63 38 62 48 53 51C42 55 18 55 9 51C5 49 3.5 47 3 43Z" fill="url(#d)"/><path d="M8 40C14 46 24 43 31 45C40 47.5 52 46 59 38C60 33 56 27 47 24.5C35 21 14 23 8 33C6.5 36 6.5 38 8 40Z" fill="#c8954f" opacity=".45"/><path d="M8 37C14 43 24 40 31 42C40 44.5 52 43 59 35C58 29 52 25 45 23.5C34 20.5 15 22 9 30C7 33 7 35 8 37Z" fill="url(#f)"/><path d="M14 30C18 26.5 24 26 29 26" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>${dots([[4, 57], [60, 57], [12, 60, 1.1], [50, 60.5, 1.1], [18, 16, 1.1], [46, 15, 1.2], [32, 12, 1]], '#fff')}` },

  'covered-bowl': { name: 'Covered bowl', art: `<defs>${lin('b', '#7cc4ff', '#2f62cf')}${lin('t', '#ffffff', '#dfe3ee')}<pattern id="c" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 2.2H9M2.2 0V9" stroke="#e8533f" stroke-width="2.6" opacity=".62"/></pattern></defs><path d="M5 30H59C59 46 49 57 39 58.5V61H25V58.5C15 57 5 46 5 30Z" fill="url(#b)"/><path d="M11 41C14 48 18 52 23 54.5" stroke="#d6eeff" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path id="q" d="M4 28C8 15 20 10 32 10S56 15 60 28L62 38Q58 41.5 54 38T46 40 38 44 30 40 22 42.5 13 39 5 41L2 38Z" fill="url(#t)"/><path d="M4 28C8 15 20 10 32 10S56 15 60 28L62 38Q58 41.5 54 38T46 40 38 44 30 40 22 42.5 13 39 5 41L2 38Z" fill="url(#c)"/><path d="M15 21C20 16.5 27 15 33 15" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"/>` },

  // ── bottles, bags and boxes ──
  vanilla: { name: 'Vanilla', art: bottle('#8a4b2a', '#3f1c12', '#fff0cd', '#c9942f', 'VANILLA', '#6b3417', 23) },
  'soy-sauce': { name: 'Soy sauce', art: bottle('#5a2c22', '#1f0d0d', '#ffe9b8', '#e0352f', 'SOY', '#b8232f', 19) },
  'sesame-oil': { name: 'Sesame oil', art: bottle('#e8a03a', '#9c5414', '#fff4da', '#f0c33c', 'SESAME', '#8a4b16', 22) },
  'vegetable-oil': { name: 'Vegetable oil', art: bottle('#fff0a0', '#e8b52c', '#ffffff', '#3f9a4d', 'VEG OIL', '#2f7a43', 23) },
  vinegar: { name: 'Vinegar', art: bottle('#fdf3cf', '#d8c07a', '#ffffff', '#4a9d58', 'VINEGAR', '#2f7a43', 23) },
  flour: { name: 'Flour', art: bag('#fffaf0', '#dccfb8', '#4a86e0', 'FLOUR', '#fff', '#fffdf7') },
  sugar: { name: 'Sugar', art: bag('#ffe3ee', '#eaa0bd', '#e0457a', 'SUGAR', '#fff', '#ffffff') },
  'brown-sugar': { name: 'Brown sugar', art: heap('#d99a5b', '#96572a', '#f0c18c', '#7a421c') },
  'baking-powder': { name: 'Baking powder', art: `<defs>${lin('t', '#ff7a6b', '#b8283f', 0, 0, 1, 0)}${lin('l', '#f4f6fb', '#99a4ba', 0, 0, 1, 0)}</defs><path d="M12 14V54C12 58 21 61.5 32 61.5S52 58 52 54V14Z" fill="url(#t)"/><path d="M12 25C14 28 22 30.5 32 30.5S50 28 52 25V47C50 50 42 52.5 32 52.5S14 50 12 47Z" fill="#fff3cf"/>${label(32, 39.5, 'BAKING', 8.5, 30, '#b8283f')}${label(32, 48.5, 'POWDER', 8.5, 32, '#b8283f')}<path d="M11 9V16C11 20 20 23 32 23S53 20 53 16V9Z" fill="url(#l)"/><ellipse cx="32" cy="9" rx="21" ry="6.5" fill="#f8faff"/><ellipse cx="32" cy="9.3" rx="16.5" ry="4.5" fill="#cdd5e3"/><path d="M16 17V50" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>` },
  'baking-soda': { name: 'Baking soda', art: box('#ffb23e', '#e07b1c', '#b95c10', 'BAKING', 'SODA', '#fff') },
  cornstarch: { name: 'Cornstarch', art: box('#ffe066', '#f2b61f', '#c98a10', 'CORN', 'STARCH', '#2f6fd0') },
  spice: { name: 'Spice jar', art: jar('#f2803c', '#b8401f', shaker()) },
  'chili-paste': { name: 'Chili paste', art: jar('#ee4a35', '#a31c25', lid('#4a9d58', '#2c6d3d'), '<path d="M32 33C27 33 25 38 27 42S34 50 38 50C35 47 36 42 36 38S35 33 32 33Z" fill="#e0352f"/><path d="M33 34C33 31 35 30 37 30" stroke="#4a9d58" stroke-width="2.2" stroke-linecap="round" fill="none"/>') },
  starter: { name: 'Sourdough starter', art: jar('#fff1cf', '#dfbd80', lid('#e6ebf5', '#929db4'), '', dots([[22, 33, 2.4], [30, 37, 3.2], [40, 34, 2.3], [25, 44, 2], [36, 45, 2.8], [43, 42, 1.7], [30, 52, 2.2], [41, 52, 2]], '#c99c58') + '<path d="M14.5 40H49.5" stroke="#e8533f" stroke-width="3.4"/>') },
  yogurt: { name: 'Yogurt', art: `<defs>${lin('t', '#ffffff', '#cfd9ea', 0, 0, 1, 0)}${rad('y', '#ffffff', '#e6e9f3')}</defs><path d="M9 24H55L50 56Q49 61 44 61H20Q15 61 14 56Z" fill="url(#t)"/><path d="M11.6 40C20 34 27 45 36 40S48 36 53 38L50 56Q49 61 44 61H20Q15 61 14 56Z" fill="#4a90e8"/><path d="M11.6 40C20 34 27 45 36 40S48 36 53 38" stroke="#a8d2ff" stroke-width="2.5" fill="none"/><ellipse cx="32" cy="23" rx="25" ry="7.5" fill="#e3e9f4"/><path d="M10 22C10 15 20 17 24 12C27 7 36 6 36 11C36 14 32 14 33 15C42 13 54 16 54 22C54 26 44 28.5 32 28.5S10 26 10 22Z" fill="url(#y)"/><path d="M17 22C24 25 38 25 46 20.5M25 16C29 18.5 35 18 38 16.8" stroke="#c4cddf" stroke-width="1.7" stroke-linecap="round" fill="none"/>` },

  // ── food ──
  'green-onion': { name: 'Green onions', art: `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f9440"/><stop offset=".5" stop-color="#7cc94f"/><stop offset=".78" stop-color="#e6f6bf"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs><g transform="translate(5.5 6) scale(.83) rotate(36 32 32)">
    ${[[20, -9, 0], [44, 9, 1], [32, 0, 0]].map(([x, a]) => `<g transform="rotate(${a} ${x} 62)"><path d="M${x - 2.5} 63 ${x - 4.5} 69M${x} 63V70M${x + 2.5} 63 ${x + 4.5} 69" stroke="#d9c79a" stroke-width="1.3" stroke-linecap="round"/><path d="M${x - 4} 24 ${x - 8}-6Q${x - 8}-9 ${x - 5.5}-7L${x} 16 ${x + 4.5}-9Q${x + 7}-11 ${x + 7}-7L${x + 4} 24V52Q${x + 6.5} 58 ${x + 4} 63Q${x} 66 ${x - 4} 63Q${x - 6.5} 58 ${x - 4} 52Z" fill="url(#g)"/><path d="M${x - 1.5} 24V56" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/></g>`).join('')}
    <path d="M17 40Q32 44.5 47 40V45.5Q32 50 17 45.5Z" fill="#e8533f"/></g>` },

  tofu: { name: 'Tofu', art: `<defs>${lin('f', '#fffaf0', '#eadcc0')}${lin('sd', '#e6d5b3', '#cdb78e')}</defs><path d="M4 26 24 14 60 21 41 35Z" fill="#fffdf8"/><path d="M4 26 41 35V56L4 46Z" fill="url(#f)"/><path d="M41 35 60 21V41L41 56Z" fill="url(#sd)"/><path d="M16 29V49.3M28.5 32V52.7M4 36 41 45.5M41 45.5 60 31M16 29 36 16.4M28.5 32 48 18.7M14 20 50.5 28" stroke="#c6af83" stroke-width="1.5" stroke-linecap="round" opacity=".8"/><path d="M8 29.5V33M20 32.5V35.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>` },

  cinnamon: { name: 'Cinnamon', art: `<defs>${lin('c', '#d98a4c', '#8a431c')}</defs>${[[-28, 4], [-8, 16]].map(([a, y]) => `<g transform="rotate(${a} 32 32) translate(0 ${y})"><rect x="1" y="21" width="58" height="13" rx="6.5" fill="url(#c)"/><path d="M8 27.5H52" stroke="#6f3212" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M9 24H50" stroke="#f3bd86" stroke-width="1.7" stroke-linecap="round" opacity=".9"/><ellipse cx="57" cy="27.5" rx="4.5" ry="6.5" fill="#b9692f"/><path d="M57 23.5C60 24 60 31 57 31S55 26 57.5 27" stroke="#5f290d" stroke-width="1.5" stroke-linecap="round" fill="none"/></g>`).join('')}` }
}

const url = {}
const pic = name => url[name] ||= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${DRAWN[name].art.replace(/\s*\n\s*/g, '')}</svg>`)
const nameIn = e => /^:([\w-]+):$/.exec(e || '')?.[1]
const Art = { DRAWN, pic, nameIn }
if (typeof module === 'object' && module.exports) module.exports = Art
else root.Art = Art
})(typeof self === 'object' ? self : this)
