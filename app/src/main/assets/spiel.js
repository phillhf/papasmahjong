/* Oberfläche der Steinreise */
'use strict';
const VERSION = '0.1.1', SPEICHER = 'steinreise.stand', { ARTEN, ETAPPEN } = R, GESAMT = R.STATIONEN * ETAPPEN, Z = Bilder.Z;
const e = i => document.getElementById(i), seite = e('seite'), fenster = e('fenster');
const MONATE = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' '), TAGE = 'Sonntag Montag Dienstag Mittwoch Donnerstag Freitag Samstag'.split(' ');
const tagName = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const heute = () => new Date(), ausTag = t => { const [j, m, d] = t.split('-').map(Number); return new Date(j, m - 1, d, 12); };

const LEER = { weiter: 0, gold: {}, tage: {}, satz: 'klassik', ton: true, hell: true, gesehen: {}, lauf: {}, frei: { groesse: 'mittel', art: 'klassik' }, seit: tagName(heute()) };
let S; try { S = Object.assign({}, LEER, JSON.parse(localStorage.getItem(SPEICHER) || '{}')); } catch (x) { S = { ...LEER }; }
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (x) { melde('Der Spielstand konnte nicht gespeichert werden.'); } };
Ton.an = S.ton;

let ansicht = 'start', monat = null, spiel = null; // spiel: { wo: 'reise'|'tag'|'frei', nr|datum, st }
let uhrHinweis; function melde(t, ms = 2600) { const h = e('hinweis'); h.textContent = t; h.classList.add('da'); clearTimeout(uhrHinweis); uhrHinweis = setTimeout(() => h.classList.remove('da'), ms); }
const knopf = (tu, inhalt, art = '', mehr = '') => `<button class="knopf ${art}" data-tu="${tu}" ${mehr}>${inhalt}</button>`;
const kopf = titel => `<header class="kopf"><button class="rund" data-tu="start" aria-label="Zurück zum Start">${Z.heim}</button><h1>${titel}</h1></header>`;

/* ---------- Seiten ---------- */
const SEITEN = {
  start() {
    const fertig = S.weiter >= GESAMT, nr = Math.min(S.weiter, GESAMT - 1), c = Math.floor(nr / ETAPPEN), t = tagName(heute()), art = ARTEN[plan('tag', t).art];
    return `<section class="start">${Bilder.ort(c)}<div class="titel"><h1>Papas Mahjong</h1></div>
      <div class="wahl">${knopf(fertig ? 'reise' : 'weiter', `<b>${fertig ? 'Die Reise ansehen' : S.weiter ? 'Weiterreisen' : 'Reise beginnen'}</b><span>${fertig ? 'Alle zwölf Steine gefunden' : `${REISE.orte[c].name}, Etappe ${nr % ETAPPEN + 1} von ${ETAPPEN}`}</span>`, 'haupt')}
      ${knopf('tag:' + t, `<b>Aufgabe des Tages</b><span>${S.tage[t] ? 'Heute geschafft' : TAGE[heute().getDay()] + ': ' + art.name}</span>${S.tage[t] ? `<i class="ok">${Z.haken}</i>` : ''}`, 'zweit')}
      <div class="reihe">${knopf('reise', 'Reisekarte')}${knopf('kalender', 'Kalender')}</div><div class="reihe">${knopf('frei', 'Freies Spiel')}${knopf('optionen', 'Einstellungen')}</div></div></section>`;
  },
  reise() {
    const jetzt = Math.floor(S.weiter / ETAPPEN);
    return kopf('Reisekarte') + `<div class="rollen">` + REISE.orte.map((o, c) => {
      const da = Math.max(0, Math.min(ETAPPEN, S.weiter - c * ETAPPEN)), offen = c <= jetzt, voll = da === ETAPPEN;
      if (!offen) return `<article class="ort-karte zu"><h2>${c + 1}. ${o.name}</h2><p>Noch ${(c - jetzt) * ETAPPEN - S.weiter % ETAPPEN} Etappen bis hierher</p></article>`;
      return `<article class="ort-karte${c === jetzt ? ' jetzt' : ''}"><div class="bild">${Bilder.ort(c, 1)}</div><h2>${c + 1}. ${o.name}</h2>${voll ? `<p>Gefunden: ${o.stein}</p>${knopf('karte:' + c, 'Postkarte lesen')}` : `<p>${da} von ${ETAPPEN} Etappen geschafft</p>`}
        <div class="etappen">${Array.from({ length: ETAPPEN }, (_, i) => { const n = c * ETAPPEN + i, g = n < S.weiter; return `<button data-tu="etappe:${n}" class="${g ? S.gold[n] ? 'gold' : 'gut' : n === S.weiter ? 'dran' : ''}" ${n > S.weiter ? 'disabled' : ''} aria-label="Etappe ${i + 1}">${i + 1}</button>`; }).join('')}</div></article>`;
    }).join('') + `<p class="leise">Goldene Etappen hast du ohne Tipp und ohne Mischen geschafft.</p></div>`;
  },
  kalender() {
    const h = heute(), m = monat || (monat = new Date(h.getFullYear(), h.getMonth(), 1)), j = m.getFullYear(), mo = m.getMonth(), n = new Date(j, mo + 1, 0).getDate(), vor = (m.getDay() + 6) % 7, jetzt = tagName(h), s = ausTag(S.seit);
    let da = 0, felder = '<i></i>'.repeat(vor);
    for (let d = 1; d <= n; d++) { const t = tagName(new Date(j, mo, d)), g = S.tage[t]; if (g) da++; felder += `<button data-tu="tag:${t}" class="${g ? g === 2 ? 'gold' : 'gut' : ''}${t === jetzt ? ' heute' : ''}" ${t > jetzt ? 'disabled' : ''} aria-label="${d}. ${MONATE[mo]}${g ? ', geschafft' : ''}">${d}</button>`; }
    const erster = m <= new Date(s.getFullYear(), s.getMonth(), 1), letzter = j === h.getFullYear() && mo === h.getMonth();
    return kopf('Kalender') + `<div class="rollen"><div class="monat"><button class="rund" data-tu="monat:-1" ${erster ? 'disabled' : ''} aria-label="Voriger Monat">${Z.links}</button><h2>${MONATE[mo]} ${j}</h2><button class="rund" data-tu="monat:1" ${letzter ? 'disabled' : ''} aria-label="Nächster Monat">${Z.rechts}</button></div>
      <div class="kalender">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<b>${x}</b>`).join('')}${felder}</div>
      <div class="pokale">${[[7, 'Bronze'], [15, 'Silber'], [n, 'Gold']].map(([z, name]) => `<div class="${name.toLowerCase()}${da >= z ? ' da' : ''}">${Z.stern}<b>${name}</b><span>${da >= z ? 'Erreicht' : `${da} von ${z} Tagen`}</span></div>`).join('')}</div>
      <p class="leise">Verpasste Tage kannst du jederzeit nachholen.</p></div>`;
  },
  frei() {
    const f = S.frei, l = S.lauf.frei;
    return kopf('Freies Spiel') + `<div class="rollen">${l ? knopf('freiweiter', `<b>Angefangenes Spiel fortsetzen</b><span>${ARTEN[l.st.art].name}</span>`, 'zweit') : ''}<h2>Wie groß?</h2><div class="reihe">${[['klein', 'Klein'], ['mittel', 'Mittel'], ['gross', 'Groß']].map(([k, n]) => knopf('fg:' + k, n, f.groesse === k ? 'an' : '', `aria-pressed="${f.groesse === k}"`)).join('')}</div>
      <h2>Welche Spielart?</h2><div class="liste">${Object.entries(ARTEN).map(([k, a]) => knopf('fa:' + k, `<b>${a.name}</b><span>${a.kurz}</span>`, f.art === k ? 'an' : '', `aria-pressed="${f.art === k}"`)).join('')}</div></div><footer>${knopf('freilos', 'Neues Spiel starten', 'haupt')}</footer>`;
  },
  optionen() {
    const schalter = (k, n, t) => `<button class="schalter" role="switch" aria-checked="${S[k]}" data-tu="schalter:${k}"><span><b>${n}</b><small>${t}</small></span><i></i></button>`;
    return kopf('Einstellungen') + `<div class="rollen"><h2>Bilder auf den Steinen</h2><div class="saetze">${Object.entries(Bilder.SAETZE).map(([k, s]) => `<button data-tu="satz:${k}" class="${S.satz === k ? 'an' : ''}" aria-pressed="${S.satz === k}"><span>${['b4', 'b20', 'b36'].map(g => `<i class="muster" style='background-image:${Bilder.stein(g, k)}'></i>`).join('')}</span><b>${s.name}</b></button>`).join('')}</div>
      ${schalter('hell', 'Freie Steine hervorheben', 'Steine, die noch nicht weg können, sind etwas dunkler.')}${schalter('ton', 'Töne', 'Leises Klacken und Klingen beim Spielen.')}
      <p class="leise">Papas Mahjong ${VERSION}. Keine Werbung, keine Käufe, kein Internet. Dein Spielstand bleibt auf diesem Gerät.</p></div>`;
  },
  spiel() {
    const st = spiel.st, a = ARTEN[st.art], titel = spiel.wo === 'reise' ? `${REISE.orte[ortNr()].name}, Etappe ${spiel.nr % ETAPPEN + 1}` : spiel.wo === 'tag' ? (d => `${TAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`)(ausTag(spiel.datum)) : 'Freies Spiel';
    return `<section class="spiel">${Bilder.ort(ortNr())}<header class="kopf"><button class="rund" data-tu="verlassen" aria-label="Zurück">${Z.heim}</button><div><h1>${titel}</h1><p id="stand"></p></div><button class="rund" data-tu="regel" aria-label="Spielregel: ${a.name}">${Z.frage}</button></header>
      <div id="feld"><div id="brett"></div></div>
      <footer id="hilfen"><button data-tu="undo">${Z.undo}<span>Zurück</span></button><button data-tu="tipp">${Z.tipp}<span>Tipp</span></button><button data-tu="misch">${Z.misch}<span>Mischen</span></button></footer></section>`;
  },
};
function ortNr() { return spiel.wo === 'reise' ? Math.floor(spiel.nr / ETAPPEN) : (spiel.st.start * 5 + 3) % R.STATIONEN; }
function zeige(a) { ansicht = a; fenster.hidden = true; e('hinweis').classList.remove('da'); seite.className = 's-' + a; seite.innerHTML = SEITEN[a](); if (a === 'spiel') bauBrett(); if (a === 'reise') { const j = seite.querySelector('.jetzt'); if (j) j.scrollIntoView({ block: 'start' }); } }
function frisch() { const r = seite.querySelector('.rollen'), y = r ? r.scrollTop : 0; seite.innerHTML = SEITEN[ansicht](); const n = seite.querySelector('.rollen'); if (n) n.scrollTop = y; }
function dialog(html) { fenster.innerHTML = `<div class="blatt">${html}</div>`; fenster.hidden = false; const k = fenster.querySelector('.haupt'); if (k) k.focus({ preventScroll: true }); }
const absatz = t => t.split('\n\n').map(x => `<p>${x}</p>`).join('');

/* ---------- Ein Brett spielen ---------- */
function plan(wo, was) { if (wo === 'reise') return R.etappe(was); if (wo === 'tag') { const d = ausTag(was); return R.tag(d.getFullYear(), d.getMonth(), d.getDate()); } return R.freiesSpiel(S.frei.groesse, S.frei.art, was); }
function starte(wo, was, frischNeu) {
  const alt = S.lauf[wo], gleich = alt && (wo === 'reise' ? alt.nr === was : wo === 'tag' ? alt.datum === was : was === undefined);
  if (gleich && !frischNeu) spiel = alt;
  else { const p = { ...plan(wo, was) }; if (frischNeu) p.start = Date.now() >>> 0; const st = R.neu(p); delete st.loesung; spiel = { wo, [wo === 'tag' ? 'datum' : 'nr']: was, st }; S.lauf[wo] = spiel; sichern(); }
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
  gewaehlt = []; const st = spiel.st, b = e('brett'); b.innerHTML = ''; b.className = 'art-' + st.art + (S.hell ? ' hell' : '');
  el = st.s.map((t, i) => { const d = document.createElement('button'); d.className = 'stein'; d.dataset.i = i; d.innerHTML = '<i></i>'; d.style.zIndex = t.z * 100 + t.x + t.y * 2; b.appendChild(d); return d; });
  passeEin(); male(); b.classList.add('auf'); setTimeout(() => b.classList.remove('auf'), 700);
}
function passeEin() {
  const st = spiel && spiel.st, f = e('feld'); if (!st || !f) return;
  const X = Math.max(...st.s.map(t => t.x)) + 2, Y = Math.max(...st.s.map(t => t.y)) + 2, H = Math.max(...st.s.map(t => t.z)) + 1, T = .085, V = 1.3;
  const w = Math.min((f.clientWidth - 14) / (X / 2 + T * H), (f.clientHeight - 14) / ((Y / 2) * V + T * H), 96), tief = w * T, b = e('brett');
  b.style.cssText = `width:${w * X / 2 + tief * H}px;height:${w * V * Y / 2 + tief * H}px;--w:${w}px;--h:${w * V}px;--t:${tief}px`;
  st.s.forEach((t, i) => { el[i].style.left = t.x / 2 * w + tief * (H - 1 - t.z) + 'px'; el[i].style.top = t.y / 2 * w * V + tief * (H - 1 - t.z) + 'px'; });
}
function male() {
  const st = spiel.st, zu = R.verschlossen(st); let rest = 0;
  st.s.forEach((t, i) => {
    const d = el[i]; d.classList.toggle('weg', !!t.weg); if (t.weg) { d.disabled = true; return; } d.disabled = false; rest++;
    const fr = R.frei(st, i), nebel = t.nebel > st.zuege.length, zuckt = t.zu && zu, rueck = merk() ? !gewaehlt.includes(i) && !d.dataset.zeig : t.ver && !fr;
    d.classList.toggle('dunkel', !fr); d.classList.toggle('wahl', gewaehlt.includes(i)); d.classList.toggle('rueck', !!rueck); d.classList.toggle('nebel', nebel); d.classList.toggle('schloss', !!zuckt);
    d.classList.toggle('andenken', !rueck && t.g[0] === 'S'); d.classList.toggle('schluessel', !rueck && t.g === 'K');
    d.firstChild.style.backgroundImage = rueck ? '' : Bilder.stein(t.g, S.satz); d.firstChild.innerHTML = nebel ? `<b>${t.nebel - st.zuege.length}</b>` : zuckt ? Z.schloss : '';
  });
  const s = st.s.filter(t => !t.weg && t.g[0] === 'S').length / 2, k = R.zuZweit(st.art);
  e('stand').textContent = st.art === 'souvenir' ? `Noch ${s} ${s === 1 ? 'Andenken-Paar' : 'Andenken-Paare'} zu finden` : k === 3 ? `Drillinge: noch ${rest / 3}` : st.art === 'zehn' ? `Summe zehn: noch ${rest / 2} Paare` : `${st.art === 'klassik' ? '' : ARTEN[st.art].name + ': '}${st.art === 'klassik' ? 'Noch' : 'noch'} ${rest / 2} ${rest === 2 ? 'Paar' : 'Paare'}`;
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
  const st = spiel.st, zu = R.verschlossen(st), nebel = st.s.filter(t => !t.weg && t.nebel > st.zuege.length).length;
  if (!R.nimm(st, l)) return; gewaehlt = []; document.querySelectorAll('.tippt').forEach(x => x.classList.remove('tippt')); male(); sichern();
  if (zu && !R.verschlossen(st) && st.s.some(t => t.zu)) { Ton.oeffnen(); melde('Alle Schlösser sind offen!'); } else { Ton.paar(); if (nebel && !st.s.some(t => !t.weg && t.nebel > st.zuege.length)) melde('Der Nebel ist weg.'); }
  if (R.gewonnen(st)) { const s = spiel; setTimeout(() => { if (spiel === s) sieg(); }, 650); return; }
  if (spiel.wo === 'reise' && spiel.nr === 0 && !S.gesehen.lehre) { const z = st.zuege.length; if (z < 3) return lehre(); S.gesehen.lehre = 1; sichern(); melde('Genau so. Jetzt bist du dran. Wenn du nicht weiterkommst, hilft unten der Tipp.', 7000); }
  pruefeEnde();
}
function pruefeEnde() { const st = spiel.st; if (R.gewonnen(st) || R.moeglich(st).length) return; setTimeout(() => { if (spiel && spiel.st === st && fenster.hidden && !R.moeglich(st).length && !R.gewonnen(st)) dialog(`<h2>Gerade passt nichts mehr</h2><p>Das macht nichts. Mische die übrigen Steine neu, dann geht es sicher weiter. Oder nimm den letzten Zug zurück.</p>${knopf('mischjetzt', 'Neu mischen', 'haupt')}${st.zuege.length ? knopf('undozu', 'Letzten Zug zurücknehmen') : ''}`); }, 500); }
function mischen() { const st = spiel.st; verdecke(); gewaehlt = []; const z = R.mische(st, Date.now() >>> 0); st.tipps++; sichern(); const b = e('brett'); b.classList.remove('auf'); void b.offsetWidth; b.classList.add('auf'); setTimeout(() => b.classList.remove('auf'), 700); male(); Ton.klack(); melde(z ? `Neu gemischt. Dafür ${z === 1 ? 'liegt ein Zug' : 'liegen ' + z + ' Züge'} wieder auf dem Brett.` : 'Neu gemischt. Es geht sicher auf.'); }
function undo() { verdecke(); gewaehlt = []; const l = R.zurueck(spiel.st); if (!l) return; Ton.klack(); male(); sichern(); }
function sieg() {
  const { wo, st } = spiel, gold = !st.tipps; let titel = 'Geschafft!', t = '', knoepfe = '', station = -1; Ton.sieg();
  if (wo === 'reise') {
    const nr = spiel.nr; if (gold) S.gold[nr] = 1; if (nr === S.weiter) { S.weiter++; if (S.weiter % ETAPPEN === 0) station = nr / ETAPPEN | 0; }
    t = `${REISE.orte[ortNr()].name}, Etappe ${nr % ETAPPEN + 1} von ${ETAPPEN}`; knoepfe = station >= 0 ? knopf('karte:' + station, 'Postkarte ansehen', 'haupt') : (nr + 1 < GESAMT ? knopf('etappe:' + (nr + 1), 'Nächste Etappe', 'haupt') : '') + knopf('reise', 'Zur Reisekarte');
  } else if (wo === 'tag') {
    const d = spiel.datum; S.tage[d] = Math.max(S.tage[d] || 0, gold ? 2 : 1); const n = Object.keys(S.tage).filter(x => x.startsWith(d.slice(0, 7))).length, ziel = [7, 15].find(z => n === z) || (n === new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate() ? n : 0);
    titel = ziel ? `${ziel === 7 ? 'Bronze' : ziel === 15 ? 'Silber' : 'Gold'} für den ${MONATE[+d.slice(5, 7) - 1]}!` : titel; t = n === 1 ? 'Dein erster Tag in diesem Monat.' : `${n} Tage in diesem Monat geschafft.`; knoepfe = knopf('kalender', 'Zum Kalender', 'haupt') + knopf('start', 'Zum Start');
  } else { t = `${ARTEN[st.art].name} ist abgeräumt.`; knoepfe = knopf('freilos', 'Noch ein Spiel', 'haupt') + knopf('start', 'Zum Start'); }
  delete S.lauf[wo]; sichern();
  dialog(`<div class="bild">${Bilder.ort(ortNr(), 1)}</div><h2>${titel}</h2><p>${t}</p>${gold ? `<p class="goldzeile">${Z.stern} Ganz ohne Hilfe, dafür gibt es Gold.</p>` : ''}${knoepfe}`);
}
function postkarte(c) { const o = REISE.orte[c], letzte = c === R.STATIONEN - 1; dialog(`<div class="bild">${Bilder.ort(c, 1)}</div><p class="oben">Postkarte ${c + 1} von ${R.STATIONEN}</p><h2>${o.name}</h2>${absatz(o.karte)}<p class="goldzeile">${Z.stern} Gefunden: ${o.stein}</p>${!letzte && S.weiter === (c + 1) * ETAPPEN ? knopf('weiter', `Weiter: ${REISE.orte[c + 1].name}`, 'haupt') : ''}${knopf('reise', 'Zur Reisekarte', letzte ? 'haupt' : '')}`); }

/* ---------- Bedienung ---------- */
const TU = {
  start: () => zeige('start'), reise: () => zeige('reise'), kalender: () => { monat = null; zeige('kalender'); }, frei: () => zeige('frei'), optionen: () => zeige('optionen'),
  weiter: () => { if (!S.gesehen.anfang) { S.gesehen.anfang = 1; sichern(); dialog(`<h2>${REISE.anfang[0]}</h2>${absatz(REISE.anfang[1])}${knopf('weiter', 'Reise beginnen', 'haupt')}`); } else starte('reise', S.weiter); },
  etappe: n => +n <= S.weiter && starte('reise', +n), tag: t => t <= tagName(heute()) && starte('tag', t), karte: c => postkarte(+c), monat: d => { monat = new Date(monat.getFullYear(), monat.getMonth() + +d, 1); frisch(); },
  fg: k => { S.frei = { ...S.frei, groesse: k }; sichern(); frisch(); }, fa: k => { S.frei = { ...S.frei, art: k }; sichern(); frisch(); }, freilos: () => { delete S.lauf.frei; starte('frei', Date.now() >>> 0); }, freiweiter: () => starte('frei'),
  satz: k => { S.satz = k; sichern(); frisch(); }, schalter: k => { S[k] = !S[k]; if (k === 'ton') { Ton.an = S.ton; if (S.ton) Ton.paar(); } sichern(); frisch(); },
  verlassen: () => { const w = spiel.wo; verdecke(); zeige({ reise: 'start', tag: 'start', frei: 'frei' }[w]); }, regel: () => zeigeRegel(), zu: () => { fenster.hidden = true; }, nochmal: () => { const s = spiel; starte(s.wo, s.wo === 'tag' ? s.datum : s.nr, true); },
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
document.addEventListener('visibilitychange', () => { if (!document.hidden && ['start', 'kalender'].includes(ansicht) && fenster.hidden) frisch(); });
window.pausieren = () => { sichern(); Ton.ruhe(); };
window.zurueckTaste = () => { if (!fenster.hidden && ansicht === 'spiel' && !R.gewonnen(spiel.st) && R.moeglich(spiel.st).length) { fenster.hidden = true; return true; } if (ansicht === 'start' && fenster.hidden) return false; if (ansicht === 'spiel' && fenster.hidden) TU.verlassen(); else zeige(ansicht === 'spiel' ? 'start' : fenster.hidden ? 'start' : ansicht); return true; };
zeige('start');
