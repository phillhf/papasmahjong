/* Alle Bilder: Steine in drei Sätzen und zwölf Landschaften, komplett als SVG gezeichnet. */
(function (welt) {
'use strict';
const ROT = '#a81c1c', GRUEN = '#0f5f3a', BLAU = '#173f86', TINTE = '#1f2530', GOLD = '#f3c04b';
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
const stein = (g, satz) => puffer[satz + g] || (puffer[satz + g] = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx=".7" dy=".9" stdDeviation=".25" flood-color="${/^S/.test(g) ? '#000' : '#fff'}" flood-opacity=".9"/></filter><g filter="url(#g)">${innen(g, satz)}</g></svg>`));

// Landschaften, berechnet mit werkzeuge/landschaft (1200 x 1600, das Wahrzeichen steht in der Mitte)
const ORTE = ['nordsee', 'rhein', 'alpen', 'venedig', 'griechenland', 'istanbul', 'kappadokien', 'samarkand', 'jaipur', 'himalaya', 'lotus', 'kyoto'];
const bild = name => `<img class="ort" src="orte/${name}.jpg" alt="" draggable="false">`, ort = i => bild(ORTE[i]);

// Steinkörper liegen als fertige Bilder in steine/ (werkzeuge/steine.js) und werden beim Start vorgeladen, damit beim Antippen nichts stockt
const KOERPER = ['hell', 'wahl', 'rueck', 'blau', 'gold', 'eis', 'rot', 'hell-d', 'rueck-d', 'blau-d', 'gold-d', 'eis-d', 'rot-d'];
const geladen = KOERPER.map(k => { const i = new Image(); i.src = `steine/${k}.png`; i.decode && i.decode().catch(() => {}); return i; });

/* Farbige Steine aus den Truhen: Der Satz aus steine/<farbe>/ ersetzt die normalen Steinkörper. Ohne Farbe gelten die Bilder aus stil.css. */
const vorgeladen = {};
function steinfarbe(f) {
  let s = document.getElementById('steinfarbe'); if (!s) { s = document.createElement('style'); s.id = 'steinfarbe'; document.head.appendChild(s); }
  const T = ['hell', 'wahl', 'rueck', 'blau', 'gold', 'hell-d', 'rueck-d', 'blau-d', 'gold-d']; s.textContent = f ? `.farbig{${T.map(k => `--s-${k}:url(steine/${f}/${k}.webp)`).join(';')}}` : '';
  if (f && !vorgeladen[f]) vorgeladen[f] = T.map(k => { const i = new Image(); i.src = `steine/${f}/${k}.webp`; i.decode && i.decode().catch(() => {}); return i; });
}
/* Truhe aus dunklem Lack mit Goldbeschlägen, zu oder offen mit Schein */
const truhe = offen => { const g = 'url(#tg)', h = 'url(#th)'; return `<svg viewBox="0 0 120 110" aria-hidden="true"><defs><linearGradient id="th" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#b8402c"/><stop offset="1" stop-color="#5a140c"/></linearGradient><linearGradient id="tg" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e3b352"/><stop offset="1" stop-color="#8f6420"/></linearGradient><radialGradient id="ts"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#ffd867" stop-opacity=".8"/><stop offset="1" stop-color="#ffc040" stop-opacity="0"/></radialGradient></defs><ellipse cx="62" cy="99" rx="50" ry="8" fill="#000" opacity=".35"/>`
  + (offen ? `<path d="M18 48L24 12Q60-2 96 12L102 48z" fill="#3a0d08" stroke="${g}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="46" rx="58" ry="40" fill="url(#ts)"/><path d="M18 50h84l-6 9H24z" fill="#ffe9a0"/>` : `<path d="M14 50V38Q14 14 40 12H80Q106 14 106 38V50z" fill="${h}" stroke="${g}" stroke-width="5" stroke-linejoin="round"/><path d="M34 13V50M86 13V50" stroke="${g}" stroke-width="7"/>`)
  + `<rect x="14" y="51" width="92" height="46" rx="5" fill="${h}" stroke="${g}" stroke-width="5"/><path d="M34 53V96M86 53V96" stroke="${g}" stroke-width="7"/><rect x="48" y="${offen ? 54 : 42}" width="24" height="26" rx="5" fill="${g}" stroke="#6b4614" stroke-width="2"/><circle cx="60" cy="${offen ? 64 : 52}" r="4" fill="#3a1c08"/><path d="M58 ${offen ? 65 : 53}h4l2 10h-8z" fill="#3a1c08"/></svg>`; };

// Kleine Vorschau einer Figur, höhere Lagen sind heller
const vorschauen = {};
function vorschau(name) {
  if (vorschauen[name]) return vorschauen[name];
  const s = R.figur(name, 2), B = Math.max(...s.map(t => t.x)) * 5 + 10, H = Math.max(...s.map(t => t.y)) * 6.5 + 13, F = ['#a8946a', '#c4b082', '#dccb9f', '#eee1c0', '#fffaf0'];
  const o = s.slice().sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x).map(t => `<rect x="${t.x * 5 - t.z * 1.5 + 8}" y="${t.y * 6.5 - t.z * 1.5 + 8}" width="9.4" height="12.4" rx="1.6" fill="${F[Math.min(4, t.z)]}" stroke="#3a2f1a" stroke-width=".7"/>`).join('');
  return vorschauen[name] = `<img class="vorschau" alt="" draggable="false" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B + 10} ${H + 10}">${o}</svg>`)}">`;
}

const Z = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ZEICHNUNG = {
  heim: Z('<path d="M15 5l-7 7 7 7"/>'), frage: Z('<path d="M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1"/>'), undo: Z('<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 8"/>'), tipp: Z('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.100.9 2.100h5.200c0-1 .3-1.600.9-2.100A6 6 0 0 0 12 3z"/>'),
  misch: Z('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'), rad: Z('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), links: Z('<path d="M15 5l-7 7 7 7"/>'), rechts: Z('<path d="M9 5l7 7-7 7"/>'), haken: Z('<path d="M5 13l4.500 4.500L19 7"/>'), stern: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.8-4.900 4.600 1.300 6.600L12 17.300 6.100 20.600l1.300-6.600L2.500 9.400l6.600-.8z"/></svg>',
  blitz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1L4 14h6l-1 9 11-14h-7z" fill="currentColor"/></svg>',
  schloss: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 11V8a4.500 4.500 0 0 1 9 0v3" fill="none" stroke="#fff" stroke-width="2.600"/><rect x="5" y="10.500" width="14" height="10.500" rx="2" fill="#fff"/><circle cx="12" cy="15.500" r="1.900" fill="#8a2a1d"/></svg>',
};
welt.Bilder = { stein, vorschau, bild, ort, steinfarbe, truhe, geladen, SAETZE, Z: ZEICHNUNG };
})(this);
