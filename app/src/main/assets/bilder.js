/* Alle Bilder: Steine in drei Sätzen und zwölf Landschaften, komplett als SVG gezeichnet. */
(function (welt) {
'use strict';
const ROT = '#b3261e', GRUEN = '#1d6b3c', BLAU = '#1b4b91', TINTE = '#1f2530', GOLD = '#f3c04b';
const kreis = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`;
const pfad = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`;
const recht = (x, y, w, h, f, r = 0, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${m}/>`;
const text = (t, x, y, g, f, m = '') => `<text x="${x}" y="${y}" font-size="${g}" fill="${f}" text-anchor="middle" ${m}>${t}</text>`;
const CJK = 'font-family="Noto Serif CJK SC,Noto Sans CJK SC,Noto Sans SC,Microsoft YaHei,SimSun,sans-serif" font-weight="700"', LATEIN = 'font-family="Roboto,Segoe UI,Arial,sans-serif" font-weight="800"';

const PUNKTE = [[[30, 40]], [[30, 23], [30, 56]], [[15, 20], [30, 40], [45, 60]], [[18, 24], [42, 24], [18, 56], [42, 56]], [[16, 20], [44, 20], [30, 40], [16, 60], [44, 60]],
  [[19, 18], [41, 18], [19, 40], [41, 40], [19, 62], [41, 62]], [[12, 14], [27, 21], [42, 28], [20, 47], [41, 47], [20, 65], [41, 65]], [[19, 13], [41, 13], [19, 31], [41, 31], [19, 49], [41, 49], [19, 67], [41, 67]],
  [[12, 17], [30, 17], [48, 17], [12, 40], [30, 40], [48, 40], [12, 63], [30, 63], [48, 63]]];
const ecke = n => text(n, 9, 14, 14, '#6a6f78', LATEIN);
function kreise(n) {
  const r = n === 1 ? 21 : n < 4 ? 11.5 : n < 6 ? 10.5 : n < 7 ? 9 : 8, F = [BLAU, GRUEN, ROT];
  return PUNKTE[n - 1].map(([x, y], i) => { const f = n === 1 ? ROT : F[n < 6 ? i % 3 : n === 6 ? (i < 2 ? 1 : 2) : n === 7 ? (i < 3 ? 1 : 2) : n === 8 ? 0 : Math.floor(i / 3)];
    return kreis(x, y, r, f) + kreis(x, y, r * .62, '#fffdf6') + kreis(x, y, r * .36, f); }).join('');
}
function bambus(n) {
  if (n === 1) return pfad('M14 60C10 38 22 22 38 20c8-8 14 0 11 7-1 18-13 30-25 32z', GRUEN) + pfad('M16 60C22 44 30 36 40 30L24 60z', ROT) + pfad('M49 25l8 2-8 4z', GOLD) + kreis(44, 24, 2.4, '#fff') + pfad('M26 58v12M32 55v15', 'none', `stroke="${ROT}" stroke-width="3"`);
  const reihen = { 2: [1, 1], 3: [1, 2], 4: [2, 2], 5: [2, 1, 2], 6: [3, 3], 7: [1, 3, 3], 8: [3, 2, 3], 9: [3, 3, 3] }[n], H = reihen.length, h = H === 2 ? 28 : 19; let o = '';
  reihen.forEach((k, j) => { for (let i = 0; i < k; i++) { const x = 30 + (i - (k - 1) / 2) * 16, y = 40 + (j - (H - 1) / 2) * (h + 3.5) - h / 2, f = (k === 1 && H > 2) || (n === 9 && i === 1) ? ROT : n === 8 && j === 1 ? BLAU : GRUEN;
    o += recht(x - 4.5, y, 9, h, f, 4) + recht(x - 6, y + h / 2 - 2, 12, 4, f, 2) + recht(x - 1, y + 3, 2, h - 6, '#ffffff66', 1); } });
  return o;
}
const ZEICHEN = '一二三四五六七八九';
function blume(n) {
  const [f, k, m] = [['#d6336c', 5, GOLD], ['#7b3fb5', 6, '#ffe08a'], ['#e8590c', 9, '#7a2e00'], ['#3b6fd4', 4, '#fff3bf']][n]; let o = pfad('M30 40V72M30 62q-12-2-14-12q12 0 14 12M30 66q12-2 14-12q-12 0-14 12', '#2f8f4e', 'stroke="#2f8f4e" stroke-width="3"');
  for (let i = 0; i < k; i++) o += `<ellipse cx="30" cy="16" rx="${k > 6 ? 5 : 8.5}" ry="13" fill="${f}" transform="rotate(${360 / k * i} 30 28)"/>`; return o + kreis(30, 28, 7, m);
}
function jahreszeit(n) {
  if (n === 0) return pfad('M10 66Q34 52 48 14', 'none', 'stroke="#6b4226" stroke-width="5" stroke-linecap="round"') + [[22, 48], [38, 40], [36, 22], [50, 26], [20, 62]].map(([x, y]) => [0, 72, 144, 216, 288].map(w => `<circle cx="${x}" cy="${y - 5}" r="4.4" fill="#ef7fa6" transform="rotate(${w} ${x} ${y})"/>`).join('') + kreis(x, y, 2.5, '#b02a5b')).join('');
  if (n === 1) { let o = ''; for (let i = 0; i < 12; i++) o += `<path d="M30 8l4 12h-8z" fill="#f08c00" transform="rotate(${i * 30} 30 39)"/>`; return o + kreis(30, 39, 16, '#fcc419'); }
  if (n === 2) return pfad('M30 8l6 12 9-5-2 13 12 1-8 10 6 8-14 2 1 9-10-6-10 6 1-9-14-2 6-8-8-10 12-1-2-13 9 5z', '#c2410c') + pfad('M30 26v46M30 50l12-12M30 50L18 38', 'none', 'stroke="#ffd8a8" stroke-width="2.5"');
  let o = ''; for (let i = 0; i < 6; i++) o += `<path d="M30 40V12M30 22l-7-6M30 22l7-6M30 30l-6-5M30 30l6-5" transform="rotate(${i * 60} 30 40)" stroke="#1971c2" stroke-width="3.6" fill="none" stroke-linecap="round"/>`; return o;
}
function klassisch(i) {
  if (i < 9) return kreise(i + 1);
  if (i < 18) return bambus(i - 8);
  if (i < 27) return ecke(i - 17) + text(ZEICHEN[i - 18], 32, 37, 29, BLAU, CJK) + text('萬', 30, 69, 30, ROT, CJK);
  if (i < 31) return text('東南西北'[i - 27], 30, 55, 44, TINTE, CJK) + text('OSWN'[i - 27], 9, 14, 14, '#6a6f78', LATEIN);
  if (i === 31) return text('中', 30, 56, 46, ROT, CJK); if (i === 32) return text('發', 30, 56, 46, GRUEN, CJK);
  if (i === 33) return `<rect x="12" y="14" width="36" height="50" rx="4" fill="none" stroke="${BLAU}" stroke-width="5"/><rect x="20" y="22" width="20" height="34" rx="2" fill="none" stroke="${BLAU}" stroke-width="2"/>`;
  return i < 38 ? blume(i - 34) : jahreszeit(i - 38);
}
const EMOJI = [...'🍎🍌🍇🍓🍋🍉🥕🌽🍄🌻🌹🌵🌲🍀🐟🐢🦋🐞🐘🐧🦉🐈🐕🐓🐄🏠⛵🚂🚗🚀🚲⚓☂⏰🔔🎈🎁⚽🎸📚☕🍰'];
const ZEICHENSATZ = [...'ABCDEFGHJKLMNPRSTUVWXYZ23456789★♥♦♣♠●▲■☾✚☀'], BUNT = [ROT, BLAU, GRUEN, '#7b2d8e', '#a14a00', TINTE];
const SAETZE = {
  klassik: { name: 'Klassisch', bild: klassisch },
  bilder: { name: 'Bilder', bild: i => text(EMOJI[i] + '\uFE0F', 30, 54, 42, TINTE, 'font-family="Noto Color Emoji,Segoe UI Emoji,sans-serif"') },
  zeichen: { name: 'Buchstaben', bild: i => text(ZEICHENSATZ[i], 30, 59, i > 30 ? 52 : 54, BUNT[+'014321054321403521034250413052140325130452'[i]], LATEIN) },
};
const ANDENKEN = [
  '<path d="M30 20v44M17 34h26M12 48c2 12 10 17 18 18 8-1 16-6 18-18" fill="none" stroke="#ffd56b" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="14" r="6" fill="none" stroke="#ffd56b" stroke-width="5"/>',
  '<path d="M12 56c6-6 5-14 6-24 1-9 6-14 12-14s11 5 12 14c1 10 0 18 6 24z" fill="#ffd56b"/><circle cx="30" cy="14" r="4" fill="#ffd56b"/><circle cx="30" cy="62" r="6" fill="#ffd56b"/>',
  '<path d="M10 58V24l11 13 9-20 9 20 11-13v34z" fill="#ffd56b"/><path d="M10 64h40" stroke="#ffd56b" stroke-width="5"/>'];
function innen(g, satz) {
  if (g === 'K') return '<circle cx="30" cy="22" r="11" fill="none" stroke="#7a4b00" stroke-width="6.5"/><path d="M30 33v34M30 56h12M30 65h9" stroke="#7a4b00" stroke-width="6.5" fill="none" stroke-linecap="round"/>';
  if (g[0] === 'S') return ANDENKEN[g[1]];
  if (g[0] === 'n') return text(g[1], 30, 60, 58, BLAU, LATEIN);
  return SAETZE[satz].bild(+g.slice(1));
}
const puffer = {};
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const stein = (g, satz) => puffer[satz + g] || (puffer[satz + g] = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80">${innen(g, satz)}</svg>`));

/* Landschaften, 400 x 800. Das Wahrzeichen liegt zwischen y 290 und 560, damit es auch auf Postkarten und im Querformat passt. */
let nr = 0;
const verlauf = (oben, unten, mitte) => { const id = 'v' + nr++; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${oben}"/>${mitte ? `<stop offset=".45" stop-color="${mitte}"/>` : ''}<stop offset="1" stop-color="${unten}"/></linearGradient></defs>`.replace('<defs>', '<defs>') + `<rect x="-400" width="1200" height="800" fill="url(#${id})"/>`; };
const breit = (y, f) => recht(-400, y, 1200, 800 - y, f);
const wolke = (x, y, s, f = '#ffffffcc') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><ellipse cx="0" cy="0" rx="42" ry="13"/><circle cx="-12" cy="-10" r="15"/><circle cx="12" cy="-13" r="19"/></g>`;
const glanz = (y, f, n = 9) => Array.from({ length: n * 3 }, (_, i) => recht(-380 + (i * 137) % 1160, y + (i * 29) % (n * 22), 34 + (i * 17) % 60, 3, f, 1.5)).join('');
const kette = (y, h, f, w = 110, s = 0) => { let d = `M-400 800V${y}`; for (let x = -400, i = s; x < 800; x += w, i++) d += `L${x + w / 2} ${y - h * (.6 + .4 * Math.sin(i * 2.4 + 1))}L${x + w} ${y}`; return pfad(d + 'V800z', f); };
const huegel = (y, h, f, w = 200, s = 0) => { let d = `M-400 800V${y}`; for (let x = -400; x < 800; x += w) d += `Q${x + w / 2} ${y - h * (1 + .5 * Math.sin(x * .013 + s))} ${x + w} ${y}`; return pfad(d + 'V800z', f); };
const tanne = (x, y, s, f) => pfad(`M${x} ${y - 60 * s}l${18 * s} ${30 * s}h${-8 * s}l${14 * s} ${30 * s}h${-48 * s}l${14 * s} ${-30 * s}h${-8 * s}z`, f);
const palme = (x, y, s, f) => pfad(`M${x} ${y}q${6 * s} ${-40 * s} ${2 * s} ${-80 * s}`, 'none', `stroke="${f}" stroke-width="${6 * s}"`) + [-150, -110, -70, -30, 10, 190].map(w => `<ellipse cx="${x + 2 * s + 20 * s}" cy="${y - 80 * s}" rx="${22 * s}" ry="${5 * s}" fill="${f}" transform="rotate(${w} ${x + 2 * s} ${y - 80 * s})"/>`).join('');
const kuppel = (x, y, w, h, f, spitze = f) => pfad(`M${x - w} ${y}C${x - w * 1.15} ${y - h * .7} ${x - w * .3} ${y - h * .85} ${x} ${y - h * 1.15}C${x + w * .3} ${y - h * .85} ${x + w * 1.15} ${y - h * .7} ${x + w} ${y}z`, f) + pfad(`M${x} ${y - h * 1.1}v${-h * .35}`, 'none', `stroke="${spitze}" stroke-width="3"`);
const dach = (x, y, w, h, f) => pfad(`M${x - w} ${y}Q${x - w * .55} ${y - h * .2} ${x - w * .45} ${y - h}H${x + w * .45}Q${x + w * .55} ${y - h * .2} ${x + w} ${y}Q${x} ${y - h * .12} ${x - w} ${y}z`, f);

const ORTE = [
  () => verlauf('#3f86b5', '#f7dfae', '#a9d3df') + kreis(290, 330, 34, '#fff1c4') + wolke(80, 210, 1.1) + wolke(320, 150, .8) + breit(470, '#2f7690') + glanz(490, '#ffffff44') + pfad('M-400 800V600Q-100 520 160 540Q300 552 420 640Q600 700 800 690V800z', '#d9c78c') + pfad('M-400 800V640Q-100 560 120 590Q260 610 330 720L340 800z', '#7f9a55')
    + pfad('M112 552L122 322H158L168 552z', '#f7f4ec') + pfad('M119.500 380h41l2.500 50h-46zM115 480h50l3 50h-56z', ROT) + recht(116, 312, 48, 10, TINTE, 2) + recht(124, 284, 32, 28, '#ffe38a', 2) + pfad('M118 286L140 262l22 24z', ROT) + recht(133, 520, 14, 32, TINTE, 7) + pfad('M250 505h70l-12 18h-46z', '#5b2f1e') + pfad('M284 500V436l34 58zM280 500V446l-24 48z', '#fffaf0'),
  () => verlauf('#5a7fb8', '#ffd9b0', '#c7c9e6') + kreis(110, 300, 30, '#ffeec0') + wolke(290, 190, 1) + huegel(470, 70, '#8296b5', 260) + huegel(520, 90, '#56785b', 230, 2) + pfad('M250 420l20-60h80l20 60z', '#6e7a5a') + recht(268, 330, 22, 60, '#c9b79a') + recht(300, 306, 26, 84, '#d8c7aa') + recht(334, 340, 18, 50, '#c9b79a') + pfad('M264 332l15-26 15 26zM296 308l17-34 17 34zM330 342l13-24 13 24z', '#5d3f55') + recht(309, 330, 7, 12, TINTE, 3)
    + pfad('M-400 800V560Q0 540 120 590T420 620Q600 640 800 600V800z', '#3f8396') + glanz(610, '#ffffff40', 7) + pfad('M-400 560Q-40 480 110 582Q60 610-400 640z', '#476b3c') + Array.from({ length: 9 }, (_, i) => pfad(`M${-40 + i * 16} ${535 + i * 5}v14`, 'none', 'stroke="#88a75b" stroke-width="6" stroke-linecap="round"')).join('') + pfad('M170 640h120l-16 24h-90z', '#fff') + recht(196, 620, 60, 20, '#e8e2d2', 3) + pfad('M204 626h8v8h-8zM220 626h8v8h-8zM236 626h8v8h-8z', BLAU),
  () => verlauf('#2f6fb0', '#e7f3f7', '#93c5e3') + wolke(90, 170, 1) + wolke(330, 240, .7) + kette(500, 190, '#9db4cc', 190, 1) + pfad('M60 560L205 268L360 560z', '#6d86a6') + pfad('M205 268L162 355l22-10 16 22 18-24 26 16z', '#fff') + pfad('M205 268L360 560H240z', '#00000018') + kette(580, 90, '#4c6d74', 150, 3) + huegel(620, 50, '#5d9150', 240) + huegel(690, 40, '#417a3d', 260, 1) + [[40, 640, 1], [85, 665, 1.3], [350, 650, 1.2], [310, 630, .8]].map(a => tanne(...a, '#234f38')).join('')
    + recht(170, 590, 84, 40, '#8a5a35') + pfad('M154 596l58-42 58 42z', '#5a3520') + recht(204, 606, 16, 24, '#3a2114') + recht(180, 604, 14, 12, '#ffe9a8') + recht(230, 604, 14, 12, '#ffe9a8') + pfad('M-400 220L800 330', 'none', 'stroke="#33475b" stroke-width="2"') + recht(280, 292, 34, 26, ROT, 5) + recht(285, 297, 24, 9, '#e7f3f7', 2),
  () => verlauf('#6c5b95', '#ffd2a1', '#f09b86') + kreis(200, 372, 44, '#fff0c2') + pfad('M-400 500V430h260v-20h90v24h80V420h60V340h6v-60l10-28 10 28v60h6v80h60v14h50v-20h70v24h90V420h100v20h330v70z', '#7a4a63') + kuppel(262, 420, 34, 44, '#8d5a72') + breit(495, '#41648a') + glanz(510, '#ffd2a155', 11)
    + [60, 100, 336].map(x => recht(x, 470, 7, 130, '#3a2b3f', 2) + recht(x, 486, 7, 14, '#f3e9da') + recht(x, 514, 7, 14, '#f3e9da')).join('') + pfad('M96 620Q200 664 318 606Q300 652 206 656Q124 654 96 620zM318 606l6-34 8 6-8 30z', '#1b1c27') + pfad('M118 630l-10-30-8 2 10 26z', '#1b1c27') + pfad('M256 626l-4-52M252 574q10-2 12 8l4 34h-22z', '#f3e9da', 'stroke="#1b1c27" stroke-width="2"') + kreis(254, 564, 8, '#c98b66') + recht(243, 554, 22, 5, GOLD, 2) + pfad('M270 560L226 690', 'none', 'stroke="#c98b66" stroke-width="4"'),
  () => verlauf('#1e7cc4', '#d8f2f7', '#7fc8ea') + kreis(80, 180, 32, '#fff6cf') + breit(450, '#1a6fae') + glanz(465, '#ffffff55', 12) + huegel(452, 22, '#6f94ae', 300) + pfad('M150 800Q130 560 230 440Q300 380 460 372L800 360V800z', '#e9dcc3')
    + [[250, 470, 70, 50], [318, 440, 74, 60], [210, 540, 80, 56], [296, 530, 90, 60], [190, 620, 90, 64], [290, 620, 110, 70]].map(([x, y, w, h], i) => recht(x, y, w, h, i % 2 ? '#fff' : '#f4f1ea', 6) + recht(x + 12, y + h - 28, 15, 28, '#1c5fa8', 7) + recht(x + w - 28, y + 14, 14, 14, '#1c5fa8', 3)).join('') + pfad('M318 440a37 37 0 0 1 74 0zM210 540a34 34 0 0 1 68 0z', '#1c5fa8') + recht(352, 384, 4, 20, '#1c5fa8') + recht(346, 390, 16, 4, '#1c5fa8') + [[285, 612], [276, 600], [292, 598], [378, 520], [388, 510]].map(([x, y]) => kreis(x, y, 11, '#d6336c')).join('') + pfad('M60 540h56l-10 14H70z', '#fff') + pfad('M88 536V480l26 50z', '#fff'),
  () => verlauf('#3b3a6b', '#ffb877', '#c2647c') + kreis(300, 300, 26, '#ffe9b8') + breit(520, '#2b4a75') + pfad('M-400 530V470Q-100 440 60 452T440 450Q650 460 800 450V530z', '#3a2f52') + kuppel(200, 420, 62, 70, '#54406b', GOLD) + kuppel(134, 440, 34, 38, '#4a3860', GOLD) + kuppel(266, 440, 34, 38, '#4a3860', GOLD) + recht(106, 420, 188, 60, '#46355c') + recht(132, 410, 136, 20, '#4e3c65') + [84, 304, 120, 270].map((x, i) => recht(x, i < 2 ? 330 : 350, 10, 150, '#54406b') + recht(x - 3, i < 2 ? 372 : 386, 16, 5, GOLD) + pfad(`M${x - 1} ${i < 2 ? 331 : 351}l6-30 6 30z`, '#6d5585')).join('')
    + [0, 1, 2, 3, 4, 5, 6].map(i => recht(122 + i * 24, 446, 10, 18, '#ffd37a', 5)).join('') + glanz(535, '#ffb87766', 12) + pfad('M40 600h130l-14 26H56z', '#f3e9da') + recht(62, 576, 80, 24, '#fff', 3) + recht(96, 556, 14, 22, ROT) + [70, 88, 106, 124].map(x => recht(x, 582, 9, 9, '#2b4a75', 2)).join('') + [[250, 250], [230, 264], [274, 240]].map(([x, y]) => pfad(`M${x} ${y}q7-8 12 0q6-8 12 0`, 'none', 'stroke="#fff" stroke-width="3"')).join(''),
  () => verlauf('#e58a5c', '#ffe6bd', '#f7bd8a') + kreis(120, 420, 30, '#fff4cf') + huegel(560, 40, '#d99e6c', 260) + [[60, 270, 1, ROT, '#ffd56b'], [300, 190, 1.35, '#2a7f86', '#f7efd9'], [200, 330, .75, '#7b3fb5', '#ffb877'], [350, 380, .5, '#e8590c', '#fff'], [150, 130, .55, BLAU, '#ffd56b']].map(([x, y, s, f, g]) => `<g transform="translate(${x} ${y}) scale(${s})">` + pfad('M0-52C46-52 52-6 12 40H-12C-52-6-46-52 0-52z', f) + pfad('M0-52C18-50 20-6 6 40H-6C-20-6-18-50 0-52z', g) + pfad('M-10 40l3 14M10 40l-3 14', 'none', 'stroke="#5a3520" stroke-width="1.500"') + recht(-8, 54, 16, 12, '#7a4a2a', 2) + '</g>').join('')
    + [[40, 640, 1.1], [120, 600, .9], [250, 610, 1.2], [340, 650, 1.35], [190, 690, 1.3]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + pfad('M-30 100Q-26 20-10-50Q0-76 10-50Q26 20 30 100z', '#e9bd8c') + pfad('M0-68Q8-60 10-50Q26 20 30 100H8z', '#c98f5f') + pfad('M-15-46Q0-96 15-46Q0-36-15-46z', '#8a5a44') + recht(-8, 20, 11, 18, '#6b4030', 5) + recht(0, -14, 8, 11, '#6b4030', 4) + '</g>').join('') + huegel(740, 26, '#b97c4c', 200),
  () => verlauf('#1f6fb2', '#fbe7bb', '#8fc7df') + kreis(330, 200, 34, '#fff6cf') + huegel(560, 30, '#dcb877', 280) + recht(90, 380, 220, 200, '#d9a55d') + recht(100, 390, 200, 190, '#2a8c9c') + pfad('M136 580V470Q136 420 200 396Q264 420 264 470V580z', '#174c6b') + pfad('M150 580V478Q150 434 200 414Q250 434 250 478V580z', '#e9c27f') + pfad('M172 580V510q0-26 28-38q28 12 28 38v70z', '#4a2f22') + Array.from({ length: 10 }, (_, i) => pfad(`M${110 + i * 20} 398l7 7-7 7-7-7z`, GOLD)).join('')
    + [[60, 330], [312, 330]].map(([x, y]) => recht(x, y, 28, 250, '#d9a55d', 3) + [0, 1, 2, 3].map(i => recht(x, y + 24 + i * 56, 28, 14, i % 2 ? '#2a8c9c' : '#1b4b91')).join('') + recht(x - 4, y - 10, 36, 12, '#2a8c9c', 3)).join('') + recht(168, 350, 64, 34, '#1b4b91') + kuppel(200, 352, 40, 62, '#2fa6b3', GOLD) + breit(580, '#e8c68c') + huegel(690, 30, '#d3a765', 220) + [[80, 650], [150, 662], [226, 652]].map(([x, y]) => `<g transform="translate(${x} ${y})" fill="#5a3520"><path d="M0 0q4-16 12-6q4-18 12-10q8 2 10 14l6-18q4-6 10-2l-1 5h-5l-6 26H34v22h-4V12H8v22H4V12Q-2 8 0 0z"/></g>`).join(''),
  () => verlauf('#e2628a', '#ffe9c7', '#f9a88b') + kreis(200, 330, 60, '#fff3cf') + huegel(520, 50, '#c98a78', 300) + pfad('M70 580V430h20v-14h30v-20h34v-20h92v20h34v20h30v14h20v150z', '#e9837a') + [94, 126, 158, 190, 222, 254, 286].map((x, i) => [420, 460, 500, 540].filter((y, j) => j || i > 1 && i < 5).map(y => pfad(`M${x} ${y + 22}v-12q0-10 10-14q10 4 10 14v12z`, i % 2 ^ (y / 40 & 1) ? '#b4455c' : '#fff1dd')).join('')).join('') + kuppel(104, 416, 16, 20, '#fff1dd', GOLD) + kuppel(296, 416, 16, 20, '#fff1dd', GOLD) + kuppel(160, 376, 18, 24, '#fff1dd', GOLD) + kuppel(240, 376, 18, 24, '#fff1dd', GOLD) + kuppel(200, 370, 24, 34, '#fff1dd', GOLD)
    + breit(580, '#d9a066') + huegel(660, 20, '#c0834c', 240) + palme(40, 640, 1.1, '#3f6b3c') + palme(372, 660, 1.3, '#3f6b3c') + `<g transform="translate(130 640)">` + pfad('M0 60V20Q4-14 50-12Q92-14 98 14q22 4 20 34q0 14 8 18q-16 6-18-14q-2-14-12-16l-6 24h-14V44H34v16H16V46z', '#6d7380') + pfad('M34-11h40l6 34H28z', ROT) + pfad('M28 22h52v5H28z', GOLD) + kreis(104, 22, 2.6, '#fff') + '</g>',
  () => verlauf('#23508c', '#f8e4da', '#7fa8d6') + kette(520, 240, '#a9bfdc', 230, 0) + pfad('M-60 600L130 300L190 380L262 250L470 600z', '#7089ad') + pfad('M130 300l-44 70 26-8 18 22 24-18 14 12 22-6zM262 250l-50 90 26-10 22 26 26-22 34 20z', '#fff') + pfad('M262 250L470 600H300z', '#0000001c') + huegel(610, 50, '#6c7a5b', 260) + pfad('M120 610V520h160v90z', '#fff8ee') + recht(112, 508, 176, 14, '#8b2f2a', 2) + recht(150, 462, 100, 46, '#fff8ee') + recht(142, 452, 116, 12, '#8b2f2a', 2) + dach(200, 452, 56, 24, GOLD) + [134, 164, 194, 224, 254].map(x => recht(x, 540, 14, 24, '#5a3520', 2)).join('') + recht(186, 574, 28, 36, '#8b2f2a', 2)
    + pfad('M-40 420Q120 520 200 440Q300 520 460 400', 'none', 'stroke="#5a3520" stroke-width="2"') + Array.from({ length: 16 }, (_, i) => { const x = -10 + i * 28, u = i < 8 ? (x + 40) / 240 : (x - 200) / 260, y = i < 8 ? 420 + 190 * u * (1 - u) + 20 * u : 440 + 180 * u * (1 - u) - 40 * u; return pfad(`M${x} ${y}h15v18l-7-5-8 5z`, ['#1c7ed6', '#fff', '#e03131', '#2f9e44', '#fcc419'][i % 5]); }).join('') + huegel(700, 36, '#4f6345', 220, 2),
  () => verlauf('#5f8f97', '#e8efdc', '#a9c9c0') + kreis(300, 250, 38, '#fff8dd') + [[-60, 470, 60, 170], [40, 480, 46, 220], [120, 480, 38, 150], [260, 480, 50, 200], [350, 480, 56, 260], [440, 480, 50, 180]].map(([x, y, w, h], i) => pfad(`M${x - w} ${y + 40}Q${x - w * .8} ${y - h} ${x} ${y - h}Q${x + w * .8} ${y - h} ${x + w} ${y + 40}z`, i % 2 ? '#4d7f73' : '#7ba596')).join('') + breit(510, '#7fb0a8') + glanz(525, '#ffffff55', 12)
    + recht(168, 420, 64, 90, '#f1e4c8') + [[200, 430, 70, 26], [200, 392, 54, 24], [200, 356, 40, 22]].map(([x, y, w, h], i) => recht(x - w * .5, y, w, 34, i % 2 ? '#c9432f' : '#b3392a') + dach(x, y, w, h, '#23484a')).join('') + pfad('M200 336v-22', 'none', `stroke="${GOLD}" stroke-width="4"`) + recht(160, 504, 80, 10, '#8f8a78', 2) + pfad('M60 640q60 26 130 0l-12 20q-54 14-106 0z', '#4a2f22') + pfad('M120 640v-40q12-8 16 4l6 36z', '#33475b') + pfad('M108 602l22-14 22 14z', GOLD) + pfad('M150 606L176 690', 'none', 'stroke="#4a2f22" stroke-width="3"') + [[330, 640], [290, 690], [360, 720], [40, 730]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="9" fill="#3f7d4d"/>` + pfad(`M${x} ${y - 4}q-16-6-14-20q10 2 14 12q-2-14 0-20q4 6 2 20q4-10 14-12q0 14-16 20z`, '#f08cae')).join(''),
  () => verlauf('#8a6fb0', '#ffe3df', '#f3b6c6') + kreis(96, 260, 36, '#fff6e6') + pfad('M-60 560L150 330Q200 300 250 330L460 560z', '#7d86b8') + pfad('M150 330Q200 300 250 330l28 30-22-6-18 20-24-18-22 22-20-20-28 14z', '#fff') + huegel(560, 40, '#8f6f8f', 260) + breit(560, '#7ba0b8') + glanz(575, '#ffffff66', 9)
    + pfad('M96 430Q200 452 304 430l6 18H90z', '#a32018') + pfad('M88 418Q200 446 312 418l4 14Q200 456 84 432z', '#2a2430') + recht(108, 474, 184, 13, '#c9302a') + recht(126, 440, 17, 210, '#c9302a', 2) + recht(257, 440, 17, 210, '#c9302a', 2) + recht(193, 446, 14, 30, '#2a2430') + recht(122, 632, 25, 20, '#2a2430', 3) + recht(253, 632, 25, 20, '#2a2430', 3) + pfad('M-400 800V690Q0 640 200 690T800 680V800z', '#6d8a5b') + pfad('M400 760Q360 560 420 380M392 560Q330 480 250 400M400 480Q360 400 330 330', 'none', 'stroke="#4a2f35" stroke-width="13" stroke-linecap="round"') + [[250, 396, 24], [282, 414, 26], [320, 452, 26], [334, 336, 32], [300, 350, 22], [372, 360, 38], [350, 410, 30], [400, 420, 36], [390, 310, 30]].map(([x, y, r], i) => kreis(x, y, r, i % 2 ? '#f7a8c0' : '#fbc7d6')).join('') + [[60, 600], [180, 720], [300, 560], [230, 640], [110, 760], [340, 700]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#fbc7d6"/>`).join(''),
];
const ort = (i, karte) => `<svg class="ort" viewBox="${karte ? '0 270 400 270' : '0 0 400 800'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ORTE[i]()}</svg>`;

const Z = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ZEICHNUNG = {
  heim: Z('<path d="M15 5l-7 7 7 7"/>'), frage: Z('<path d="M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1"/>'), undo: Z('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 8"/>'), tipp: Z('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.100.9 2.100h5.200c0-1 .3-1.600.9-2.100A6 6 0 0 0 12 3z"/>'),
  misch: Z('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'), rad: Z('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), links: Z('<path d="M15 5l-7 7 7 7"/>'), rechts: Z('<path d="M9 5l7 7-7 7"/>'), haken: Z('<path d="M5 13l4.500 4.500L19 7"/>'), stern: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300 6.100 20.600l1.300-6.600L2.500 9.400l6.600-.8z"/></svg>',
  schloss: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#fff" stroke-width="2.600"/><rect x="5" y="10.500" width="14" height="10.500" rx="2" fill="#fff"/><circle cx="12" cy="15.500" r="1.900" fill="#8a2a1d"/></svg>',
};
welt.Bilder = { stein, ort, SAETZE, Z: ZEICHNUNG };
})(this);
