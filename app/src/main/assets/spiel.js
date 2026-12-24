/* Oberfläche der Steinreise */
'use strict';
const VERSION = '0.5.1', SPEICHER = 'steinreise.stand', { ARTEN, ETAPPEN } = R, GESAMT = R.STATIONEN * ETAPPEN, Z = Bilder.Z;
const e = i => document.getElementById(i), seite = e('seite'), fenster = e('fenster');
const MONATE = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' '), TAGE = 'Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag'.split(' ');
const tagName = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const heute = () => new Date(), ausTag = t => { const [j, m, d] = t.split('-').map(Number); return new Date(j, m - 1, d, 12); };

const LEER = { weiter: 0, gold: {}, tage: {}, satz: 'klassik', muster: '', ton: true, klang: true, leben: true, hell: true, gesehen: {}, lauf: {}, teile: {}, favoriten: [], frei: {}, seit: tagName(heute()) };
let S; try { S = JSON.parse(localStorage.getItem(SPEICHER) || '{}'); } catch (x) { S = {}; }
S = bereite(S);
function bereite(roh) { const S = { ...LEER, ...roh };
S.frei = { groesse: 'mittel', art: 'klassik', stufe: 1, figur: '', ...S.frei };
// Bis 0.2.0 gab es eine Aufgabe je Tag, sie ist heute die mittlere
for (const t in S.tage) if (!S.teile[t]) S.teile[t] = [0, S.tage[t], 0];
if (S.lauf.tag) { S.lauf.tag1 = { ...S.lauf.tag, teil: 1 }; delete S.lauf.tag; }
for (const k of ['gold', 'tage', 'gesehen', 'lauf', 'teile']) S[k] = { ...S[k] }; S.truhen = { ...S.truhen }; S.favoriten = [...S.favoriten];
if (!S.zahl) S.zahl = Stand.nachtragen(S); // Bis 0.4.0 wurde nicht gezählt
return S; }
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (x) { melde('Der Spielstand konnte nicht gespeichert werden.'); } };
const schalte = () => { Ton.an = S.ton; Klang.an = S.klang; Leben.an = S.leben; Bilder.steinfarbe(S.muster); }; schalte();

let ansicht = 'start', monat = null, tagDatum = '', tagVon = 'start', spiel = null; // spiel: { wo: 'reise'|'tag'|'frei', nr|datum+teil, p, st }
const STUFEN = ['Leicht', 'Mittel', 'Knifflig'], teileVon = t => S.teile[t] || [0, 0, 0], punktZahl = n => String(n).replace(/\B(?=(\d{3})+$)/, '.');
let uhrHinweis; function melde(t, ms = 2600) { const h = e('hinweis'); h.textContent = t; h.classList.add('da'); clearTimeout(uhrHinweis); uhrHinweis = setTimeout(() => h.classList.remove('da'), ms); }
const knopf = (tu, inhalt, art = '', mehr = '') => `<button class="knopf ${art}" data-tu="${tu}" ${mehr}>${inhalt}</button>`;
const kopf = (titel, tu = 'start') => `<header class="kopf"><button class="rund" data-tu="${tu}" aria-label="Zurück">${Z.heim}</button><h1>${titel}</h1></header>`;

const GROESSEN = [['klein', 'Klein'], ['mittel', 'Mittel'], ['gross', 'Groß']];
/* ---------- Seiten ---------- */
const SEITEN = {
  start() {
    const fertig = S.weiter >= GESAMT, nr = Math.min(S.weiter, GESAMT - 1), c = Math.floor(nr / ETAPPEN), t = tagName(heute()), n = teileVon(t).filter(Boolean).length;
    return `<section class="start">${Bilder.bild(GAERTEN[c].bild)}<div class="titel"><h1>Papas Mahjong</h1></div>
      <div class="wahl">${knopf('reise', `<b>${fertig ? 'Die Reise ansehen' : S.weiter ? 'Weiterreisen' : 'Reise beginnen'}</b><span>${fertig ? 'Alle zwölf Gärten durchwandert' : `${GAERTEN[c].name}, Etappe ${nr + 1}`}</span>`, 'haupt')}
      ${knopf('tag:' + t, `<b>Aufgaben des Tages</b><span>${n ? `${n} von 3 geschafft` : 'Leicht, mittel oder knifflig'}</span>${S.tage[t] ? `<i class="ok">${Z.haken}</i>` : ''}`, 'zweit')}
      <div class="reihe">${knopf('kalender', 'Kalender')}${knopf('frei', 'Freies Spiel')}</div><div class="reihe">${knopf('rueckblick', 'Rückblick')}${knopf('optionen', 'Einstellungen')}</div></div></section>`;
  },
  reise() {
    const punkt = n => { const c = Math.floor(n / ETAPPEN), [x, y] = KARTE[c][(n % ETAPPEN + 1) * 8], da = n < S.weiter; return `<button class="punkt ${da ? S.gold[n] ? 'gold' : 'gut' : n === S.weiter ? 'dran' : 'zu'}" style="left:${x}%;top:${y}%" data-tu="etappe:${n}" ${n > S.weiter ? 'disabled' : ''} aria-label="Etappe ${n + 1}">${n > S.weiter ? Z.schloss : n + 1}</button>`; };
    const truhe = c => { const [x, y] = TRUHEN[c], da = S.weiter >= (c + 1) * ETAPPEN; return `<button class="truhe ${!da ? 'zu' : S.truhen[c] ? 'leer' : 'voll'}" style="left:${x}%;top:${y}%" data-tu="truhe:${c}" aria-label="Truhe im ${GAERTEN[c].name}">${Bilder.truhe(!!S.truhen[c])}</button>`; };
    return `<section class="reise"><header class="kopf"><button class="rund" data-tu="start" aria-label="Zurück">${Z.heim}</button><div><h1>Reise</h1><p>${S.weiter >= GESAMT ? 'Du bist am Ziel' : `Etappe ${S.weiter + 1} von ${GESAMT}`}</p></div></header><div class="rollen karte"><div class="welt">`
      + GAERTEN.map((g, c) => `<div class="garten"><img src="karte/${g.karte}.jpg" alt="" draggable="false" loading="lazy" decoding="async"><canvas class="leben" data-garten="${c}" width="1" height="1"></canvas>${truhe(c)}${Array.from({ length: ETAPPEN }, (_, i) => punkt(c * ETAPPEN + i)).join('')}<b class="schild">${g.name}</b></div>`).reverse().join('') + `<i id="licht" hidden></i></div></div></section>`;
  },
  tag() {
    const d = ausTag(tagDatum), g = teileVon(tagDatum), n = g.filter(Boolean).length, z = zeitVon(tagDatum);
    return kopf(`${TAGE[d.getDay()].slice(0, 2)}, ${d.getDate()}. ${MONATE[d.getMonth()]}`, 'tagzu') + `<div class="rollen"><div class="zeitbild">${Bilder.bild(z.bild)}<b>${z.name}</b></div><p class="leise">${n === 3 ? 'Alle drei geschafft. Wunderbar!' : n ? 'Der Tag zählt schon. Wenn du magst, warten noch weitere Aufgaben.' : 'Such dir eine aus. Eine geschaffte Aufgabe reicht, damit der Tag zählt.'}</p><div class="liste">${STUFEN.map((s, i) => { const p = plan('tag', { datum: tagDatum, teil: i }), l = S.lauf['tag' + i], a = ARTEN[p.art];
      return `<button class="knopf aufgabe${g[i] ? ' fertig' : ''}" data-tu="teil:${i}">${Bilder.vorschau(p.figur)}<div><small>${s}${l && l.datum === tagDatum && l.st.zuege.length ? ', angefangen' : ''}</small><b>${a.name}</b><span>${a.kurz}</span></div>${g[i] ? `<i class="ok${g[i] === 2 ? ' gold' : ''}">${Z.haken}</i>` : ''}</button>`; }).join('')}</div></div>`;
  },
  kalender() {
    const h = heute(), m = monat || (monat = new Date(h.getFullYear(), h.getMonth(), 1)), j = m.getFullYear(), mo = m.getMonth(), n = new Date(j, mo + 1, 0).getDate(), vor = (m.getDay() + 6) % 7, jetzt = tagName(h), s = ausTag(S.seit);
    let da = 0, felder = '<i></i>'.repeat(vor);
    for (let d = 1; d <= n; d++) { const t = tagName(new Date(j, mo, d)), g = S.tage[t]; if (g) da++; felder += `<button data-tu="tag:${t}" class="${g ? g === 2 ? 'gold' : 'gut' : ''}${t === jetzt ? ' heute' : ''}" ${t > jetzt ? 'disabled' : ''} aria-label="${d}. ${MONATE[mo]}${g ? ', geschafft' : ''}">${d}${g ? `<i class="punkte">${'<u></u>'.repeat(teileVon(t).filter(Boolean).length)}</i>` : ''}</button>`; }
    const erster = m <= new Date(s.getFullYear(), s.getMonth(), 1), letzter = j === h.getFullYear() && mo === h.getMonth();
    return kopf('Kalender') + `<div class="rollen"><div class="monat"><button class="rund" data-tu="monat:-1" ${erster ? 'disabled' : ''} aria-label="Voriger Monat">${Z.links}</button><h2>${MONATE[mo]} ${j}</h2><button class="rund" data-tu="monat:1" ${letzter ? 'disabled' : ''} aria-label="Nächster Monat">${Z.rechts}</button></div>
      <div class="kalender">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<b>${x}</b>`).join('')}${felder}</div>
      <div class="pokale">${[[7, 'Bronze'], [15, 'Silber'], [n, 'Gold']].map(([z, name]) => `<div class="${name.toLowerCase()}${da >= z ? ' da' : ''}">${Z.stern}<b>${name}</b><span>${da >= z ? 'Erreicht' : `${da} von ${z} Tagen`}</span></div>`).join('')}</div>
      <p class="leise">Jeder Tag hat drei Aufgaben, eine davon reicht. Die Punkte zeigen, wie viele du geschafft hast. Verpasste Tage kannst du jederzeit nachholen.</p></div>`;
  },
  frei() {
    const f = S.frei, l = S.lauf.frei, reihe = (tu, w, l) => `<div class="reihe">${l.map(([k, n]) => knopf(tu + ':' + k, n, w === k ? 'an' : '', `aria-pressed="${w === k}"`)).join('')}</div>`;
    return kopf('Freies Spiel') + `<div class="rollen">${l ? knopf('freiweiter', `<b>Angefangenes Spiel fortsetzen</b><span>${ARTEN[l.st.art].name}</span>`, 'zweit') : ''}<h2>Welche Figur?</h2><button class="knopf aufgabe" data-tu="figuren">${f.figur ? Bilder.vorschau(f.figur) : `<i class="vorschau">${Z.misch}</i>`}<div><b>${f.figur || 'Zufällig'}</b><span>Figur aussuchen</span></div></button>${f.figur ? '' : reihe('fg', f.groesse, GROESSEN)}
      <h2>Wie schwer?</h2>${reihe('fs', f.stufe, [[0, 'Leicht'], [1, 'Mittel'], [2, 'Schwer']])}
      <h2>Welche Spielart?</h2><div class="liste">${Object.entries(ARTEN).map(([k, a]) => knopf('fa:' + k, `<b>${a.name}</b><span>${a.kurz}</span>`, f.art === k ? 'an' : '', `aria-pressed="${f.art === k}"`)).join('')}</div></div><footer>${knopf('freilos', 'Neues Spiel starten', 'haupt')}</footer>`;
  },
  figuren() {
    const karte = n => `<div class="figur${S.frei.figur === n ? ' an' : ''}"><button data-tu="figur:${n}">${Bilder.vorschau(n)}<b>${n}</b></button><button class="stern${S.favoriten.includes(n) ? ' da' : ''}" data-tu="favorit:${n}" aria-pressed="${S.favoriten.includes(n)}" aria-label="${n} als Favorit">${Z.stern}</button></div>`;
    return kopf('Figur aussuchen', 'frei') + `<div class="rollen">${knopf('figur:', 'Zufällige Figur', S.frei.figur ? '' : 'an')}${S.favoriten.length ? `<h2>Deine Favoriten</h2><div class="figuren">${S.favoriten.map(karte).join('')}</div>` : '<p class="leise">Mit dem Stern merkst du dir deine Lieblingsfiguren. Sie stehen dann ganz oben.</p>'}${GROESSEN.map(([k, n]) => `<h2>${n}</h2><div class="figuren">${Object.keys(R.FIGUREN[k]).map(karte).join('')}</div>`).join('')}<h2>Zur Jahreszeit</h2><div class="figuren">${Object.keys(R.FIGUREN.zeit).map(karte).join('')}</div></div>`;
  },
  optionen() {
    const schalter = (k, n, t) => `<button class="schalter" role="switch" aria-checked="${S[k]}" data-tu="schalter:${k}"><span><b>${n}</b><small>${t}</small></span><i></i></button>`;
    return kopf('Einstellungen') + `<div class="rollen"><h2>Bilder auf den Steinen</h2><div class="saetze">${Object.entries(Bilder.SAETZE).map(([k, s]) => `<button data-tu="satz:${k}" class="${S.satz === k ? 'an' : ''}" aria-pressed="${S.satz === k}"><span>${['b4', 'b20', 'b36'].map(g => `<i class="muster" style='--b:${Bilder.stein(g, k)}'></i>`).join('')}</span><b>${s.name}</b></button>`).join('')}</div>
      <h2>Farbe der Steine</h2><p class="leise">Neue Farben liegen in den Truhen am Ende der Gärten.</p><div class="farben"><button data-tu="muster:" class="${S.muster ? '' : 'an'}" aria-pressed="${!S.muster}">${probe('', true)}Jade</button>${GAERTEN.map((g, c) => S.truhen[c] ? `<button data-tu="muster:${g.stein}" class="${S.muster === g.stein ? 'an' : ''}" aria-pressed="${S.muster === g.stein}">${probe(g.stein, true)}${g.steinName}</button>` : `<button class="zu" data-tu="truhewo:${c}" aria-label="Noch verschlossen, ${g.name}">${Z.schloss}${g.name}</button>`).join('')}</div>
      <h2>Bild und Ton</h2>${schalter('hell', 'Freie Steine hervorheben', 'Steine, die noch nicht weg können, sind etwas dunkler.')}${schalter('ton', 'Töne', 'Leises Klacken und Klingen beim Spielen.')}${schalter('klang', 'Gartenklänge', 'Wasser, Wind, Vögel und Klangschalen im Hintergrund.')}${schalter('leben', 'Bewegung auf der Karte', 'Kois, Blütenblätter, Laternen und Schnee.')}
      <h2>Spielstand sichern</h2><p class="leise">Speichere deinen Fortschritt als Datei, zum Beispiel für ein neues Handy. Dort holst du ihn hier wieder zurück.</p><div class="reihe">${knopf('sichern', 'Speichern')}${knopf('holen', 'Zurückholen')}</div>
      ${knopf('datenschutz', 'Datenschutz')}<p class="leise">Papas Mahjong ${VERSION}. Keine Werbung, keine Käufe, kein Internet. Dein Spielstand bleibt auf diesem Gerät.</p></div>`;
  },
  rueckblick() {
    const z = S.zahl, tage = Object.keys(S.tage).length, folge = Stand.laengsteFolge(S.tage), gold = Object.keys(S.gold).length, truhen = Object.keys(S.truhen).length, arten = Object.entries(z.arten).sort((a, b) => b[1] - a[1]).slice(0, 3), seit = ausTag(S.seit), w = (n, eins, viele) => `<div><b>${punktZahl(n)}</b><span>${n === 1 ? eins : viele}</span></div>`;
    return kopf('Rückblick') + `<div class="rollen"><p class="leise">Dabei seit dem ${seit.getDate()}. ${MONATE[seit.getMonth()]} ${seit.getFullYear()}.</p><div class="werte">${w(z.paare, 'Paar abgeräumt', 'Paare abgeräumt')}${w(z.spiele, 'Spiel geschafft', 'Spiele geschafft')}${w(S.weiter, 'Etappe der Reise', 'Etappen der Reise')}${w(gold, 'Etappe mit Gold', 'Etappen mit Gold')}${w(tage, 'Tag mit Tagesaufgabe', 'Tage mit Tagesaufgabe')}${w(folge, 'Tag am Stück', 'Tage am Stück')}${w(truhen, 'Truhe geöffnet', 'Truhen geöffnet')}${w(S.favoriten.length, 'Lieblingsfigur', 'Lieblingsfiguren')}</div>
      ${arten.length ? `<h2>Am liebsten gespielt</h2><div class="liste">${arten.map(([k, n]) => `<div class="schalter"><b>${ARTEN[k].name}</b><span>${punktZahl(n)}-mal</span></div>`).join('')}</div>` : ''}
      <h2>Die Gärten</h2><div class="balken">${GAERTEN.map((g, c) => { const n = Math.max(0, Math.min(ETAPPEN, S.weiter - c * ETAPPEN)); return `<div><b>${g.name}</b><span>${n} von ${ETAPPEN}</span><i><u style="width:${n / ETAPPEN * 100}%"></u></i></div>`; }).join('')}</div></div>`;
  },
  spiel() {
    const st = spiel.st, a = ARTEN[st.art], titel = spiel.wo === 'reise' ? `Etappe ${spiel.nr + 1}` : spiel.wo === 'tag' ? (d => `${TAGE[d.getDay()].slice(0, 2)}, ${d.getDate()}. ${MONATE[d.getMonth()]}`)(ausTag(spiel.datum)) : 'Freies Spiel';
    return `<section class="spiel">${hintergrund()}<header class="kopf"><button class="rund" data-tu="verlassen" aria-label="Zurück">${Z.heim}</button><div><h1>${titel}</h1><p id="stand"></p></div><button class="rund" data-tu="regel" aria-label="Spielregel: ${a.name}">${Z.frage}</button></header>
      <div id="feld"><div id="brett"></div></div>
      <footer id="hilfen"><button data-tu="undo">${Z.undo}<span>Zurück</span></button><button data-tu="tipp">${Z.tipp}<span>Tipp</span></button><button data-tu="misch">${Z.misch}<span>Mischen</span></button></footer></section>`;
  },
};
const zeitVon = t => { const d = ausTag(t); return R.jahreszeit(d.getFullYear(), d.getMonth(), d.getDate()); };
// Ein kleiner Musterstein in einer Farbe, mit Bild oder nackt
const probe = (farbe, nackt, bild = 'b4', ruecken) => `<i class="muster${nackt ? ' nackt' : ''}${ruecken ? ' ruecken' : ''}" style='${nackt ? '' : `--b:${Bilder.stein(bild, S.satz)};`}${farbe ? `--s-hell:url(steine/${farbe}/hell.webp);--s-rueck:url(steine/${farbe}/rueck.webp)` : ''}'></i>`;
const gartenNr = () => Math.floor(spiel.nr / ETAPPEN), hintergrund = () => spiel.wo === 'reise' ? Bilder.bild(GAERTEN[gartenNr()].bild) : spiel.wo === 'tag' ? Bilder.bild(zeitVon(spiel.datum).bild) : Bilder.ort((spiel.st.start * 5 + 3) % R.STATIONEN);
function zeige(a) { ansicht = a; fenster.hidden = true; e('hinweis').classList.remove('da'); seite.className = 's-' + a; seite.innerHTML = SEITEN[a](); if (a === 'spiel') bauBrett(); if (a === 'reise') { zeigeStelle(S.weiter); const k = seite.querySelector('.karte'); Leben.start(k, GAERTEN, LAMPEN); let uhr = 0; k.addEventListener('scroll', () => { clearTimeout(uhr); uhr = setTimeout(klinge, 250); }, { passive: true }); } klinge(); }
/* Die Klangkulisse passt zum Garten in der Bildmitte oder zum Brett */
function gartenImBlick() { const k = seite.querySelector('.karte'), w = k.firstElementChild.offsetHeight, y = (k.scrollTop + k.clientHeight * .5) / w; return GAERTEN.length - 1 - Math.max(0, Math.min(GAERTEN.length - 1, Math.floor(y * GAERTEN.length))); }
function klinge() {
  if (ansicht === 'reise') { const c = gartenImBlick(); Klang.setze('garten' + c, GAERTEN[c].klang); } else if (ansicht === 'spiel') { if (spiel.wo === 'reise') Klang.setze('garten' + gartenNr(), GAERTEN[gartenNr()].klang); else if (spiel.wo === 'tag') { const z = zeitVon(spiel.datum).art; Klang.setze(z, ZEITKLANG[z]); } else Klang.setze('frei', FREIKLANG); } else Klang.setze('', null);
}
function frisch() { const r = seite.querySelector('.rollen'), y = r ? r.scrollTop : 0; seite.innerHTML = SEITEN[ansicht](); const n = seite.querySelector('.rollen'); if (n) n.scrollTop = y; }
function dialog(html) { fenster.innerHTML = `<div class="blatt">${html}</div>`; fenster.hidden = false; const k = fenster.querySelector('.haupt'); if (k) k.focus({ preventScroll: true }); }

/* ---------- Ein Brett spielen ---------- */
function plan(wo, was) { if (wo === 'reise') return R.etappe(was); if (wo === 'tag') { const d = ausTag(was.datum); return R.tag(d.getFullYear(), d.getMonth(), d.getDate(), was.teil); } return R.freiesSpiel(S.frei.groesse, S.frei.art, was, S.frei.stufe, S.frei.figur); }
const platz = s => s.wo === 'tag' ? 'tag' + s.teil : s.wo; // Jede der drei Tagesaufgaben merkt sich ihren eigenen Stand
function starte(wo, was, frischNeu) {
  const wer = wo === 'tag' ? { wo, datum: was.datum, teil: was.teil } : { wo, nr: was }, alt = S.lauf[platz(wer)], gleich = alt && (wo === 'reise' ? alt.nr === was : wo === 'tag' ? alt.datum === was.datum : was === undefined);
  if (gleich && !frischNeu) spiel = alt;
  else { const p = { ...(frischNeu && spiel && spiel.p || plan(wo, was)) }; if (frischNeu) p.start = Date.now() >>> 0; const st = R.neu(p); delete st.loesung; spiel = { ...wer, p, st }; S.lauf[platz(spiel)] = spiel; sichern(); }
  zeige('spiel');
  if (R.gewonnen(spiel.st)) return sieg();
  pruefeEnde();
  const art = spiel.st.art; if (!S.gesehen[art]) { S.gesehen[art] = 1; sichern(); if (art !== 'klassik') zeigeRegel(true); else if (!spiel.st.zuege.length) lehre(); }
}
function zeigeRegel(neu) { const a = ARTEN[spiel.st.art]; dialog(`${neu ? '<p class="oben">Neue Spielart</p>' : ''}<h2>${a.name}</h2><p>${a.regel}</p>${spiel.st.art === 'klassik' || neu ? '' : `<p>${ARTEN.klassik.regel.split('. ').slice(1).join('. ')}</p>`}${knopf('zu', neu ? 'Los geht’s' : 'Weiterspielen', 'haupt')}${neu ? '' : knopf('nochmal', 'Von vorn beginnen')}`); }
function lehre() { melde('Tippe die beiden leuchtenden Steine an.', 60000); const p = R.tipp(spiel.st); if (p) leuchte(p, 60000); }

let gewaehlt = [], el = [], offenBis = 0, uhrMerk, uhrLeucht, sperreTipp = false;
const merk = () => spiel.st.art === 'merken';
function bauBrett() {
  gewaehlt = []; const st = spiel.st, b = e('brett'); b.innerHTML = ''; b.className = 'art-' + st.art + (S.hell ? ' hell' : '') + (S.muster && !['blitz', 'serie'].includes(st.art) ? ' farbig' : ''); // Bei Blitz und Serien bedeutet die Steinfarbe etwas
  el = st.s.map((t, i) => { const d = document.createElement('button'); d.className = 'stein'; d.dataset.i = i; d.innerHTML = '<i></i>'; d.style.zIndex = t.z * 100 + t.x + t.y * 2; b.appendChild(d); return d; });
  passeEin(); male(); b.classList.add('auf'); setTimeout(() => b.classList.remove('auf'), 700);
}
function passeEin() {
  const st = spiel && spiel.st, f = e('feld'); if (!st || !f) return;
  const X = Math.max(...st.s.map(t => t.x)) + 2, Y = Math.max(...st.s.map(t => t.y)) + 2, H = Math.max(...st.s.map(t => t.z)) + 1, T = .13, V = 1.3;
  const w = Math.min((f.clientWidth - 14) / (X / 2 + T * H), (f.clientHeight - 14) / ((Y / 2) * V + T * H), 96), tief = w * T, b = e('brett');
  b.style.cssText = `width:${w * X / 2 + tief * H}px;height:${w * V * Y / 2 + tief * H}px;--w:${w}px;--h:${w * V}px;--t:${tief}px`;
  st.s.forEach((t, i) => { el[i].style.left = t.x / 2 * w + tief * (H - 1 - t.z) + 'px'; el[i].style.top = t.y / 2 * w * V + tief * (H - 1 - t.z) + 'px'; });
}
function male() {
  const st = spiel.st, zu = R.verschlossen(st); let rest = 0;
  st.s.forEach((t, i) => {
    const d = el[i]; d.classList.toggle('weg', !!t.weg); if (t.weg) { d.disabled = true; return; } d.disabled = false; rest++;
    const fr = R.frei(st, i), nebel = t.nebel > st.zuege.length, zuckt = t.zu && zu, blitz = t.blitz && t.blitz > st.zuege.length, f = st.art === 'serie' ? R.farbe(t.g) : blitz ? 'eis' : '', rueck = merk() ? !gewaehlt.includes(i) && !d.dataset.zeig : t.ver && !fr;
    d.classList.toggle('dunkel', !fr); d.classList.toggle('wahl', gewaehlt.includes(i)); d.classList.toggle('rueck', !!rueck); d.classList.toggle('nebel', nebel); d.classList.toggle('schloss', !!zuckt);
    d.classList.toggle('f-eis', f === 'eis'); d.classList.toggle('f-rot', f === 'rot');
    d.classList.toggle('andenken', !rueck && t.g[0] === 'S'); d.classList.toggle('schluessel', !rueck && t.g === 'K');
    d.firstChild.style.backgroundImage = rueck ? '' : Bilder.stein(t.g, S.satz); d.firstChild.innerHTML = nebel ? `<b>${t.nebel - st.zuege.length}</b>` : zuckt ? Z.schloss : t.blitz ? `<em class="${blitz ? t.blitz - st.zuege.length < 4 ? 'eilt' : '' : 'aus'}">${blitz ? t.blitz - st.zuege.length : Z.blitz}</em>` : '';
  });
  const s = st.s.filter(t => !t.weg && t.g[0] === 'S').length / 2, k = R.zuZweit(st.art);
  if (st.art === 'serie') { const x = R.serie(st); e('stand').innerHTML = `${punktZahl(x.punkte)} von ${punktZahl(st.ziel)} Punkten${x.laenge ? ` <i class="farbe ${x.farbe}"></i>${x.laenge > 1 ? '×' + Math.min(5, x.laenge) : ''}` : ''}`; }
  else if (st.art === 'blitz') { const n = Math.min(...st.s.filter(t => !t.weg && t.blitz > st.zuege.length).map(t => t.blitz - st.zuege.length)); e('stand').textContent = `Noch ${rest / 2} ${rest === 2 ? 'Paar' : 'Paare'}${n < 999 ? `, Blitz in ${n}` : ''}`; }
  else e('stand').textContent = st.art === 'souvenir' ? `Noch ${s} ${s === 1 ? 'Andenken-Paar' : 'Andenken-Paare'}` : k === 3 ? `Drillinge: noch ${rest / 3}` : st.art === 'zehn' ? `Summe zehn: noch ${rest / 2} Paare` : `${st.art === 'klassik' ? '' : ARTEN[st.art].name + ': '}${st.art === 'klassik' ? 'Noch ' : ''}${rest / 2} ${rest === 2 ? 'Paar' : 'Paare'}`;
  seite.querySelector('[data-tu=undo]').disabled = !st.zuege.length;
}
function leuchte(l, ms = 4000) { document.querySelectorAll('.tippt').forEach(x => x.classList.remove('tippt')); l.forEach(i => el[i].classList.add('tippt')); clearTimeout(uhrLeucht); uhrLeucht = setTimeout(() => l.forEach(i => el[i] && el[i].classList.remove('tippt')), ms); }
function verdecke() { clearTimeout(uhrMerk); if (offenBis) { offenBis = 0; gewaehlt = []; male(); } }
function tippeStein(i) {
  const st = spiel.st; if (st.s[i].weg || R.gewonnen(st)) return; verdecke();
  const sp = R.sperre(st, i);
  if (sp) {
    Ton.dumpf(); wackle(i, sp.durch);
    melde({ auf: 'Auf diesem Stein liegt noch etwas.', seite: 'Links und rechts liegt noch ein Stein.', schloss: 'Verschlossen. Finde erst die beiden Schlüssel.', nebel: `Der Nebel löst sich nach ${st.s[i].nebel - st.zuege.length} weiteren ${R.zuZweit(st.art) === 3 ? 'Drillingen' : 'Paaren'} auf.` }[sp.art]); return;
  }
  if (gewaehlt.includes(i)) { if (!merk()) gewaehlt = gewaehlt.filter(x => x !== i); male(); return; }
  Ton.klack(); const k = R.zuZweit(st.art), neu = [...gewaehlt, i];
  if (merk()) {
    gewaehlt = neu; male(); if (neu.length < 2) return;
    if (R.passt(st, neu)) { sperreTipp = true; setTimeout(() => { sperreTipp = false; if (spiel && spiel.st === st) raeume(neu); }, 350); } else { offenBis = 1; uhrMerk = setTimeout(verdecke, 1600); } return;
  }
  if (neu.length > 1 && (st.art === 'zehn' ? !R.passt(st, neu) : st.s[i].g !== st.s[neu[0]].g)) { gewaehlt = [i]; male(); return; }
  if (neu.length < k) { gewaehlt = neu; male(); return; }
  raeume(neu);
}
function wackle(i, durch) { [i, ...durch].forEach((j, n) => { const c = n ? 'imweg' : 'wackelt'; el[j].classList.remove(c); void el[j].offsetWidth; el[j].classList.add(c); setTimeout(() => el[j] && el[j].classList.remove(c), 900); }); }
function raeume(l) {
  const st = spiel.st, zu = R.verschlossen(st), nebel = st.s.filter(t => !t.weg && t.nebel > st.zuege.length).length, aus = R.erloschen(st);
  if (!R.nimm(st, l)) return; gewaehlt = []; document.querySelectorAll('.tippt').forEach(x => x.classList.remove('tippt')); male(); sichern();
  if (zu && !R.verschlossen(st) && st.s.some(t => t.zu)) { Ton.oeffnen(); melde('Alle Schlösser sind offen!'); } else { Ton.paar(); if (nebel && !st.s.some(t => !t.weg && t.nebel > st.zuege.length)) melde('Der Nebel ist weg.'); }
  if (R.erloschen(st) > aus) melde('Ein Blitz ist erloschen. Spiel ruhig weiter, oder nimm den Zug zurück.', 5000);
  if (st.art === 'serie') { const x = R.serie(st), p = document.createElement('b'), q = el[l[1]]; p.className = 'plus'; p.textContent = '+' + x.plus; p.style.left = q.style.left; p.style.top = q.style.top; e('brett').appendChild(p); setTimeout(() => p.remove(), 1100); }
  if (R.gewonnen(st)) { const s = spiel; setTimeout(() => { if (spiel === s) sieg(); }, 650); return; }
  if (spiel.wo === 'reise' && spiel.nr === 0 && !S.gesehen.lehre) { const z = st.zuege.length; if (z < 3) return lehre(); S.gesehen.lehre = 1; sichern(); melde('Genau so. Jetzt bist du dran. Wenn du nicht weiterkommst, hilft unten der Tipp.', 7000); }
  pruefeEnde();
}
function pruefeEnde() { const st = spiel.st; if (R.gewonnen(st) || R.moeglich(st).length) return; setTimeout(() => { if (spiel && spiel.st === st && fenster.hidden && !R.moeglich(st).length && !R.gewonnen(st)) dialog(`<h2>Gerade passt nichts mehr</h2><p>Das macht nichts. Mische die übrigen Steine neu, dann geht es sicher weiter. Oder nimm den letzten Zug zurück.</p>${knopf('mischjetzt', 'Neu mischen', 'haupt')}${st.zuege.length ? knopf('undozu', 'Letzten Zug zurücknehmen') : ''}`); }, 500); }
function mischen() { const st = spiel.st; verdecke(); gewaehlt = []; const z = R.mische(st, Date.now() >>> 0); st.tipps++; sichern(); const b = e('brett'); b.classList.remove('auf'); void b.offsetWidth; b.classList.add('auf'); setTimeout(() => b.classList.remove('auf'), 700); male(); Ton.klack(); melde(z ? `Neu gemischt. Dafür ${z === 1 ? 'liegt ein Zug' : 'liegen ' + z + ' Züge'} wieder auf dem Brett.` : 'Neu gemischt. Es geht sicher auf.'); }
function undo() { verdecke(); gewaehlt = []; const l = R.zurueck(spiel.st); if (!l) return; Ton.klack(); male(); sichern(); }
function sieg() {
  const { wo, st } = spiel, gold = R.gold(st); S.zahl.spiele++; S.zahl.paare += st.zuege.length; S.zahl.arten[st.art] = (S.zahl.arten[st.art] || 0) + 1; let titel = 'Geschafft!', t = '', knoepfe = '', station = -1; Ton.sieg();
  if (wo === 'reise') {
    const nr = spiel.nr, schon = nr < S.weiter; let neu = false; if (gold) S.gold[nr] = 1; if (nr === S.weiter) { S.weiter++; if (S.weiter % ETAPPEN === 0) station = nr / ETAPPEN | 0; }
    neu = nr === S.weiter - 1 && !schon; t = `Etappe ${nr + 1} von ${GESAMT}`; if (neu && S.weiter >= GESAMT) { titel = 'Du bist am Ziel'; t = 'Alle zwölf Gärten liegen hinter dir.'; } else if (neu && station >= 0) { titel = `${GAERTEN[station].name} geschafft`; t = 'Am Ende des Gartens wartet eine Truhe auf dich.'; }
    knoepfe = neu && station >= 0 ? knopf('truhe:' + station, 'Truhe öffnen', 'haupt') + knopf('weg:' + nr, 'Weitergehen') : neu ? knopf('weg:' + nr, 'Weitergehen', 'haupt') : knopf('reise', 'Zur Karte', 'haupt');
  } else if (wo === 'tag') {
    const d = spiel.datum, g = teileVon(d).slice(), schonDa = !!S.tage[d]; g[spiel.teil] = Math.max(g[spiel.teil], gold ? 2 : 1); S.teile[d] = g; const auf = [0, 1, 2].filter(i => !g[i]); S.tage[d] = Math.max(S.tage[d] || 0, gold ? 2 : 1); const n = Object.keys(S.tage).filter(x => x.startsWith(d.slice(0, 7))).length, ziel = schonDa ? 0 : [7, 15].find(z => n === z) || (n === new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate() ? n : 0);
    titel = ziel ? `${ziel === 7 ? 'Bronze' : ziel === 15 ? 'Silber' : 'Gold'} für den ${MONATE[+d.slice(5, 7) - 1]}!` : titel; t = schonDa ? `${3 - auf.length} von 3 Aufgaben an diesem Tag geschafft.` : n === 1 ? 'Dein erster Tag in diesem Monat.' : `${n} Tage in diesem Monat geschafft.`; tagDatum = d; knoepfe = (auf.length ? knopf('teil:' + auf[0], `Nächste Aufgabe: ${STUFEN[auf[0]]}`, 'haupt') : '') + knopf('kalender', 'Zum Kalender', auf.length ? '' : 'haupt') + knopf('start', 'Zum Start');
  } else { t = `${ARTEN[st.art].name} ist abgeräumt.`; knoepfe = knopf('freilos', 'Noch ein Spiel', 'haupt') + knopf('start', 'Zum Start'); }
  delete S.lauf[platz(spiel)]; sichern();
  dialog(`<div class="bild">${hintergrund()}</div><h2>${titel}</h2><p>${t}</p>${gold ? `<p class="goldzeile">${Z.stern} Ganz ohne Hilfe, dafür gibt es Gold.</p>` : !st.tipps && R.erloschen(st) ? '<p>Ein Blitz ist erloschen, deshalb diesmal ohne Gold.</p>' : !st.tipps && !R.geschafft(st) ? `<p>Alles abgeräumt. Für Gold brauchst du ${punktZahl(st.ziel)} Punkte.</p>` : ''}${knoepfe}`);
}
/* ---------- Unterwegs auf der Karte ---------- */
// Ort auf der ganzen Karte in Prozent: Garten 1 liegt unten, Garten 12 oben
const aufKarte = (c, k) => [KARTE[c][k][0], (GAERTEN.length - 1 - c + KARTE[c][k][1] / 100) / GAERTEN.length * 100];
function blickAuf(y) { const r = seite.querySelector('.karte'); r.scrollTop = r.firstElementChild.offsetHeight * y / 100 - r.clientHeight * .55; }
function zeigeStelle(n) { const m = Math.min(n, GESAMT - 1); blickAuf(aufKarte(Math.floor(m / ETAPPEN), (m % ETAPPEN + 1) * 8)[1]); }
/* Nach einer geschafften Etappe wandert ein Licht den Weg entlang zum nächsten Punkt. */
function wandere(n) {
  zeige('reise'); if (n + 1 >= GESAMT) return; const c = Math.floor(n / ETAPPEN), a = (n % ETAPPEN + 1) * 8, l = []; for (let k = 0; k <= 8; k++) l.push(aufKarte(c, a + k));
  if (n % ETAPPEN === ETAPPEN - 1) for (let k = 0; k <= 8; k++) l.push(aufKarte(c + 1, k));
  const licht = e('licht'), ziel = seite.querySelector(`[data-tu="etappe:${n + 1}"]`), dauer = l.length * 170; let t0 = 0; licht.hidden = false; ziel.classList.add('wartet');
  const schritt = t => { if (!licht.isConnected) return; t0 = t0 || t; const q = Math.min(1, (t - t0) / dauer), s = q * q * (3 - 2 * q) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(s)), m = s - i, x = l[i][0] + (l[i + 1][0] - l[i][0]) * m, y = l[i][1] + (l[i + 1][1] - l[i][1]) * m; licht.style.left = x + '%'; licht.style.top = y + '%'; blickAuf(y); if (q < 1) requestAnimationFrame(schritt); else { licht.hidden = true; ziel.classList.remove('wartet'); Ton.klack(); } };
  blickAuf(l[0][1]); requestAnimationFrame(schritt);
}

/* ---------- Truhen ---------- */
function oeffne(c) {
  if (S.weiter < (c + 1) * ETAPPEN) return melde(`Diese Truhe geht auf, wenn du alle ${ETAPPEN} Etappen im ${GAERTEN[c].name} geschafft hast.`, 4000);
  const g = GAERTEN[c], neu = !S.truhen[c], unterwegs = ansicht === 'spiel'; if (neu) { S.truhen[c] = 1; sichern(); Ton.truhe(); } if (!unterwegs) { const k = seite.querySelector(`[data-tu="truhe:${c}"]`); if (k) { k.className = 'truhe leer'; k.innerHTML = Bilder.truhe(true); } }
  const weiter = unterwegs && (c + 1) * ETAPPEN < GESAMT ? 'weg:' + ((c + 1) * ETAPPEN - 1) : unterwegs ? 'reise' : 'zu';
  dialog(`<div class="fund">${Bilder.truhe(true)}</div><h2>${neu ? 'Neue Steine' : 'Diese Truhe ist schon offen'}: ${g.steinName}</h2><div class="proben">${probe(g.stein, false, 'b4')}${probe(g.stein, false, 'b20')}${probe(g.stein, true, '', true)}${probe(g.stein, false, 'b36')}</div>${S.muster === g.stein ? `<p>Mit diesen Steinen spielst du gerade.</p>${knopf(weiter, unterwegs ? 'Weitergehen' : 'Schließen', 'haupt')}` : `${knopf(`nimm:${g.stein}:${weiter}`, 'Mit diesen Steinen spielen', 'haupt')}${knopf(weiter, unterwegs ? 'Weitergehen' : 'Schließen')}`}<p class="leise">Wechseln kannst du jederzeit in den Einstellungen.</p>`);
}

/* ---------- Spielstand als Datei ---------- */
// App ist die Brücke zu Android (MainActivity). Im Browser gibt es sie nicht, dort wird die Datei heruntergeladen.
window.sicherungsText = () => Stand.verpacke(S, VERSION);
window.gesichert = ok => { if (ok) { S.letzte = tagName(heute()); sichern(); } melde(ok ? 'Dein Spielstand ist gespeichert.' : 'Das Speichern hat nicht geklappt. Versuch es bitte noch einmal.', 5000); };
let mitgebracht = null; // gelesene Sicherung, wartet auf das Ja
window.geholt = text => {
  const d = Stand.entpacke(text); if (!d) return dialog(`<h2>Das passt nicht</h2><p>Diese Datei ist keine Sicherung von Papas Mahjong. Dein Spielstand bleibt, wie er ist.</p>${knopf('zu', 'In Ordnung', 'haupt')}`);
  mitgebracht = d.stand; const w = d.gesichert, was = s => `Etappe ${Math.min(GESAMT, s.weiter + 1)}, ${Object.keys(s.tage).length} ${Object.keys(s.tage).length === 1 ? 'Tag' : 'Tage'} im Kalender`;
  dialog(`<h2>Spielstand zurückholen?</h2><p><b>In der Datei${w ? ` vom ${w.getDate()}. ${MONATE[w.getMonth()]} ${w.getFullYear()}` : ''}:</b><br>${was(d.stand)}</p><p><b>Auf diesem Gerät:</b><br>${was(S)}</p><p>Der Spielstand auf diesem Gerät wird dabei ersetzt.</p>${knopf('uebernimm', 'Ja, zurückholen', 'haupt')}${knopf('zu', 'Abbrechen')}`);
};

/* ---------- Bedienung ---------- */
const TU = {
  start: () => zeige('start'), reise: () => zeige('reise'), kalender: () => { monat = null; zeige('kalender'); }, frei: () => zeige('frei'), optionen: () => zeige('optionen'), rueckblick: () => zeige('rueckblick'),
  truhe: c => oeffne(+c), truhewo: c => melde(`Diese Farbe liegt in der Truhe im ${GAERTEN[+c].name}.`), muster: f => { S.muster = f; sichern(); schalte(); frisch(); }, nimm: r => { const [f, ...w] = r.split(':'); S.muster = f; sichern(); schalte(); const [k, ...x] = w; TU[k](x.join(':')); },
  datenschutz: () => dialog(`<h2>Datenschutz</h2><p>Papas Mahjong hat kein Konto, keine Werbung, keine Käufe und keine Berechtigungen, auch nicht für das Internet. Niemand bekommt Daten von dir.</p><p>Auf dem Gerät liegen nur dein Spielstand und deine Einstellungen. Sie verschwinden, wenn du das Spiel deinstallierst. Eine Sicherungsdatei entsteht nur, wenn du sie selbst speicherst.</p><p>Ist die Sicherung von Android eingeschaltet, kann Android den Spielstand in deinem eigenen Google-Konto ablegen.</p><p class="leise">Vollständig unter github.com/phillhf/papasmahjong, Datei store/DATENSCHUTZ.md. Anbieter: phillhf</p>${knopf('zu', 'Schließen', 'haupt')}`),
  sichern: () => { const name = `Papas-Mahjong-${tagName(heute())}.json`; if (window.App) return App.speichern(name); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([sicherungsText()], { type: 'application/json' })); a.download = name; a.click(); gesichert(true); },
  holen: () => { if (window.App) return App.holen(); const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => i.files[0] && i.files[0].text().then(window.geholt); i.click(); },
  uebernimm: () => { if (!mitgebracht) return; S = bereite(mitgebracht); mitgebracht = null; spiel = null; sichern(); schalte(); zeige('start'); melde('Dein Spielstand ist wieder da.'); },
  weg: n => wandere(+n),
  etappe: n => +n <= S.weiter && starte('reise', +n), tag: t => { if (t > tagName(heute())) return; tagDatum = t; tagVon = ansicht === 'kalender' ? 'kalender' : 'start'; zeige('tag'); }, tagzu: () => zeige(tagVon), teil: i => starte('tag', { datum: tagDatum, teil: +i }), monat: d => { monat = new Date(monat.getFullYear(), monat.getMonth() + +d, 1); frisch(); },
  figuren: () => zeige('figuren'), figur: n => { S.frei = { ...S.frei, figur: n }; sichern(); zeige('frei'); }, favorit: n => { S.favoriten = S.favoriten.includes(n) ? S.favoriten.filter(x => x !== n) : [...S.favoriten, n]; sichern(); frisch(); }, fs: k => { S.frei = { ...S.frei, stufe: +k }; sichern(); frisch(); },
  fg: k => { S.frei = { ...S.frei, groesse: k }; sichern(); frisch(); }, fa: k => { S.frei = { ...S.frei, art: k }; sichern(); frisch(); }, freilos: () => { delete S.lauf.frei; starte('frei', Date.now() >>> 0); }, freiweiter: () => starte('frei'),
  satz: k => { S.satz = k; sichern(); frisch(); }, schalter: k => { S[k] = !S[k]; schalte(); if (k === 'ton' && S.ton) Ton.paar(); if (k === 'klang') { if (S.klang) Klang.setze('probe', FREIKLANG); else Klang.setze('', null); } sichern(); frisch(); },
  verlassen: () => { const w = spiel.wo; verdecke(); if (w === 'tag') tagDatum = spiel.datum; zeige({ reise: 'reise', tag: 'tag', frei: 'frei' }[w]); }, regel: () => zeigeRegel(), zu: () => { fenster.hidden = true; }, nochmal: () => { const s = spiel; starte(s.wo, s.wo === 'tag' ? s : s.nr, true); },
  undo, undozu: () => { fenster.hidden = true; undo(); }, misch: mischen, mischjetzt: () => { fenster.hidden = true; mischen(); },
  tipp: () => { const st = spiel.st; verdecke(); if (R.gewonnen(st)) return; const p = R.tipp(st); if (!p) return pruefeEnde(); st.tipps++; sichern(); gewaehlt = []; if (merk()) { p.forEach(i => { el[i].dataset.zeig = 1; }); male(); setTimeout(() => { p.forEach(i => { if (el[i]) delete el[i].dataset.zeig; }); if (spiel && spiel.st === st && ansicht === 'spiel') male(); }, 1800); } else male(); leuchte(p, merk() ? 1800 : 5000); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.tu) { const [k, ...r] = b.dataset.tu.split(':'); TU[k](r.join(':')); }
});
// Steine reagieren schon beim Aufsetzen des Fingers, das verzeiht kleine Wackler
document.addEventListener('pointerdown', ev => { const s = ev.target.closest('.stein'); if (s && !sperreTipp && fenster.hidden) { ev.preventDefault(); tippeStein(+s.dataset.i); } });
addEventListener('keydown', ev => { const s = document.activeElement; if ((ev.key === 'Enter' || ev.key === ' ') && s && s.classList.contains('stein')) { ev.preventDefault(); tippeStein(+s.dataset.i); } });
addEventListener('contextmenu', ev => ev.preventDefault());
addEventListener('resize', () => ansicht === 'spiel' && passeEin());
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['start', 'kalender', 'tag'].includes(ansicht) && fenster.hidden) frisch(); });
window.pausieren = () => { sichern(); Ton.ruhe(); };
window.weiter = () => Ton.weiter();
window.zurueckTaste = () => { if (!fenster.hidden && ansicht === 'spiel' && !R.gewonnen(spiel.st) && R.moeglich(spiel.st).length) { fenster.hidden = true; return true; } if (ansicht === 'start' && fenster.hidden) return false; if (ansicht === 'spiel' && fenster.hidden) TU.verlassen(); else if (ansicht === 'tag') zeige(tagVon); else if (ansicht === 'figuren') zeige('frei'); else zeige(ansicht === 'spiel' ? 'start' : fenster.hidden ? 'start' : ansicht); return true; };
zeige('start');
