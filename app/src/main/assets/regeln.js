/* Spielregeln der Steinreise: Figuren, Verteilen, freie Steine, Tipps, Etappen, Tagesaufgaben. Ohne Bildschirm, damit alles testbar ist. */
(function (welt) {
'use strict';

// Zufall mit festem Startwert: gleiche Etappe und gleicher Tag geben immer dasselbe Brett
function zufall(a) { a >>>= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function misch(l, r) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

/* Figuren: Lagen durch |, Reihen durch /. „5x3“ ist ein volles Rechteck. Jede Lage und jede Reihe wird mittig gesetzt.
   Höchstens 7 Steine breit, damit die Steine auf dem Handy groß bleiben. */
const FIGUREN = {
  klein: {
    'Floß': '4x5|2x3|1x2', 'Kreuz': '.##./.##./####/####/.##./.##.|2x4|1x2', 'Fenster': '#####/#...#/#...#/#...#/#####|#####/#...#/#...#/#...#/#####',
    'Pyramide': '#/##/###/####/#####|#/##/###/####|#/##/###|#/##', 'Raute': '#/##/###/####/###/##/#|#/##/###/##/#|#/##/#|1x1',
    'Blüte': '.#.#./#####/.###./#####/.#.#.|3x3|2x2', 'Turm': '3x6|2x5|1x4', 'Welle': '##.../####./.####/...##/.####/####./##...|##/##/##',
    'Brücke': '######/######/##..##/##..##|4x2|2x1', 'Diamant': '##/####/######/####/##|##/####/##|2x1', 'Tor': '#####/#####/##.##/##.##/##.##|3x2|1x1',
  },
  mittel: {
    'Herz': '.##.##./#######/#######/.#####./..###../...#...|.#.#./#####/.###./..#..|3x2|1x1',
    'Haus': '...#.../..###../.#####./#######/.#####./.##.##./.##.##.|#/###/#####/###/#.#|#/##/##',
    'Kleine Schildkröte': '######/.####./######/######/.####./######|4x4|2x2|1x1',
    'Schmetterling': '##...##/###.###/#######/.#####./#######/###.###/##...##|#...#/##.##/.###./##.##/#...#|1x3',
    'Zwillingstürme': '###.###/###.###/###.###/###.###/###.###/###.###|##..##/##..##/##..##/##..##|#...#/#...#',
    'Sanduhr': '#######/.#####./..###../..###../..###../.#####./#######|#####/.###./..#../.###./#####|3x5',
    'Burg': '#.#.#.#/#######/#######/.#####./.#####./#######|5x4|3x2', 'Tanne': '#/###/#####/###/#####/#######/#/#|#/###/#/###/#####|#/#/#/###',
    'Segelboot': '...#.../...##../...###./...####/#######/.#####./.#####.|...../...../..##./#####/.###./.###.|3x1',
    'Fisch': '..###.#/.######/#######/#######/.######/..###.#|.##../####./####./.##..|2x2', 'Krone': '#..#..#/##.#.##/#######/#######/#######|#...#/#####/#####|3x1',
    'Teich': '######/######/##..##/##..##/######/######|######/#....#/#....#/######|4x1', 'Laterne': '..#../.###./#####/#####/#####/.###./..#..|#/###/###/###/#|1x4|1x2',
    'Terrassen': '#######/######/#####/####/###/##|######/#####/####/###|####/###/##',
  },
  gross: {
    'Große Schildkröte': '7x8|5x6|3x4|2x2|1x1', 'Pagode': '#/###/#####/###/#####/###/#######/#######/#######|#/###/#/###/#/#####/#####|#/#/#/#/###|1x3',
    'Festung': '7x8|#######/#.....#/#.###.#/#.###.#/#.###.#/#.###.#/#.....#/#######|3x4|1x2', 'Doppelpyramide': '7x9|######/#####/####/####/#####/######|####/###/###/####|1x2',
    'Seerose': '..###../.#####./#######/#######/#######/#######/.#####./..###..|.###./#####/#####/#####/#####/.###.|3x4|2x2',
    'Drachen': '##...../####.../######./.######/.######/######./####.../##.....|###../####./.####/.####/####./###..|##/##/##/##|1x2',
    'Tempel': '#/###/#####/#######/#######/##.#.##/##.#.##/#######|#/###/#####/#####/#...#/#...#/#####|#/###/###|1x1',
    'Vier Berge': '7x8|##...##/###.###/##...##/......./##...##/###.###/##...##|#...#/#...#/...../#...#/#...#', 'Schatztruhe': '6x8|6x6|4x4|4x2|2x1',
    'Labyrinth': '#######/#.#.#.#/#######/#.###.#/#.###.#/#######/#.#.#.#/#######|#######/......./.#####./..###../..###../.#####./......./#######|3x4|1x4',
  },
};
function lage(text) {
  const m = /^(\d+)x(\d+)$/.exec(text), reihen = m ? Array(+m[2]).fill('#'.repeat(+m[1])) : text.split('/');
  return { b: Math.max(...reihen.map(r => r.length)), h: reihen.length, reihen };
}
const ueber = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
/* Baut eine Figur aus Steinen mit halben Schritten: ein Stein ist 2 breit und 2 hoch. Die Zahl der Steine ist durch „teiler“ teilbar. */
function figur(name, teiler) {
  const text = FIGUREN.klein[name] || FIGUREN.mittel[name] || FIGUREN.gross[name], lagen = text.split('|').map(lage), s = [];
  const B = Math.max(...lagen.map(l => l.b)), H = Math.max(...lagen.map(l => l.h));
  lagen.forEach((l, z) => l.reihen.forEach((r, j) => [...r].forEach((c, i) => {
    if (c !== '#') return;
    const t = { x: B - r.length + 2 * i, y: H - l.h + 2 * j, z };
    // Ein Stein muss mindestens zur Hälfte aufliegen, sonst fällt er weg
    const auf = z ? s.filter(u => u.z === z - 1 && ueber(u, t)).reduce((a, u) => a + (2 - Math.abs(u.x - t.x)) * (2 - Math.abs(u.y - t.y)), 0) : 4;
    if (auf >= 2) s.push(t);
  })));
  while (s.length % teiler) s.pop();
  return s;
}

const ARTEN = {
  klassik: { name: 'Klassisch', kurz: 'Räume alle Steine ab.', regel: 'Tippe zwei gleiche Steine an, dann verschwinden sie. Ein Stein ist frei, wenn nichts auf ihm liegt und links oder rechts Platz ist.' },
  verdeckt: { name: 'Verdeckte Steine', kurz: 'Manche Steine zeigen ihr Bild erst, wenn sie frei sind.', regel: 'Einige Steine liegen mit dem Bild nach unten. Sobald ein Stein frei wird, dreht er sich von selbst um.' },
  souvenir: { name: 'Andenken suchen', kurz: 'Finde drei Paar goldene Andenken.', regel: 'Unter den Steinen liegen drei Paar goldene Andenken. Hast du alle gefunden, ist die Etappe geschafft. Der Rest darf liegen bleiben.' },
  merken: { name: 'Merkspiel', kurz: 'Decke zwei gleiche Steine auf.', regel: 'Alle Steine sind verdeckt. Tippe einen freien Stein an, dann den zweiten. Sind sie gleich, verschwinden sie. Wenn nicht, merk dir, wo sie liegen.' },
  schloss: { name: 'Schlüssel und Schloss', kurz: 'Finde die beiden Schlüssel, dann gehen die Schlösser auf.', regel: 'Steine mit einem Schloss lassen sich nicht wegnehmen. Räume das Schlüsselpaar ab, dann springen alle Schlösser auf.' },
  nebel: { name: 'Nebel', kurz: 'Der Nebel lichtet sich Zug um Zug.', regel: 'Über manchen Steinen liegt Nebel. Die Zahl zeigt, nach wie vielen Paaren er sich auflöst. Danach kannst du den Stein normal wegnehmen.' },
  drilling: { name: 'Drillinge', kurz: 'Immer drei gleiche Steine gehören zusammen.', regel: 'Hier verschwinden Steine nur zu dritt. Tippe nacheinander drei gleiche freie Steine an.' },
  zehn: { name: 'Summe zehn', kurz: 'Zwei Steine müssen zusammen zehn ergeben.', regel: 'Auf den Steinen stehen Zahlen. Nimm immer zwei weg, die zusammen zehn ergeben, zum Beispiel 3 und 7 oder 5 und 5.' },
};
const zuZweit = art => art === 'drilling' ? 3 : 2;
const passt = (st, l) => { const g = l.map(i => st.s[i].g); return st.art === 'zehn' ? +g[0].slice(1) + +g[1].slice(1) === 10 : g.every(x => x === g[0]); };

// Nachbarn einmal je Brett bestimmen
const cache = new WeakMap();
function nachbarn(st) {
  let n = cache.get(st.s); if (n) return n;
  n = st.s.map(a => { const o = { auf: [], li: [], re: [], unter: [] }; st.s.forEach((b, j) => {
    if (b.z > a.z && ueber(a, b)) o.auf.push(j); if (b.z === a.z - 1 && ueber(a, b)) o.unter.push(j);
    if (b.z === a.z && Math.abs(b.y - a.y) < 2) { if (b.x === a.x - 2) o.li.push(j); if (b.x === a.x + 2) o.re.push(j); }
  }); return o; });
  cache.set(st.s, n); return n;
}
const verschlossen = st => st.s.some(t => t.g === 'K' && !t.weg);
/* Warum ist ein Stein nicht frei? Leer = frei, sonst Art der Sperre und die Steine, die im Weg liegen. */
function sperre(st, i) {
  const n = nachbarn(st)[i], t = st.s[i], da = l => l.filter(j => !st.s[j].weg);
  if (da(n.auf).length) return { art: 'auf', durch: da(n.auf) };
  if (da(n.li).length && da(n.re).length) return { art: 'seite', durch: [...da(n.li), ...da(n.re)] };
  if (t.zu && verschlossen(st)) return { art: 'schloss', durch: [] };
  if (t.nebel > st.zuege.length) return { art: 'nebel', durch: [] };
  return null;
}
const frei = (st, i) => !st.s[i].weg && !sperre(st, i);
const freie = st => st.s.map((_, i) => i).filter(i => frei(st, i));

/* Verteilt Bilder so auf die liegenden Steine, dass das Brett sicher aufgeht: Es wird in Gedanken rückstandslos
   abgeräumt, und jede dabei weggenommene Gruppe bekommt zusammengehörige Bilder. Gibt die Reihenfolge zurück oder null. */
function verteile(st, gruppen, r) {
  const k = zuZweit(st.art), N = nachbarn(st), n0 = st.zuege.length, hatSchloss = st.s.some(t => t.zu && !t.weg);
  for (let versuch = 0; versuch < 250; versuch++) {
    const normal = misch(gruppen.filter(g => !/^[KS]/.test(g[0])), r), folge = normal.slice();
    gruppen.filter(g => g[0][0] === 'S').forEach((g, i, l) => folge.splice(Math.floor(folge.length * (.45 + .4 * i / l.length)), 0, g));
    const schl = gruppen.find(g => g[0] === 'K'); let kOffen = !!schl, kBei = Math.floor(folge.length * (.15 + r() * .3));
    const weg = st.s.map(t => !!t.weg), da = l => l.some(j => !weg[j]), weg_ = []; let rest = weg.filter(w => !w).length, zug = 0;
    while (rest) {
      const f = []; for (let i = 0; i < weg.length; i++) { const t = st.s[i]; if (weg[i] || da(N[i].auf) || da(N[i].li) && da(N[i].re) || t.nebel > n0 + zug || t.zu && hatSchloss && kOffen) continue; f.push(i); }
      if (f.length < k) break;
      const wahl = []; for (let q = 0; q < k; q++) {
        const w = f.map(i => 1 + 3 * st.s[i].z + 2 * N[i].unter.filter(j => !weg[j]).length + N[i].li.concat(N[i].re).filter(j => !weg[j]).length);
        let x = r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < f.length - 1 && (x -= w[i]) > 0) i++; wahl.push(f.splice(i, 1)[0]);
      }
      let g; if (kOffen && (zug >= kBei || f.length < k || !folge.length)) { g = schl; kOffen = false; } else g = folge.shift();
      wahl.forEach(i => { weg[i] = true; }); weg_.push([wahl, misch(g.slice(), r)]); rest -= k; zug++;
    }
    if (rest) continue;
    weg_.forEach(([w, g]) => w.forEach((i, q) => { st.s[i].g = g[q]; }));
    return weg_.map(w => w[0]);
  }
  return null;
}

/* Neues Brett. p: { figur, art, sorten (Zahl verschiedener Bilder), start (Startwert) } */
function neu(p) {
  const r = zufall(p.start), art = p.art, k = zuZweit(art);
  for (let runde = 0; runde < 20; runde++) {
    const st = { figur: p.figur, art, s: figur(p.figur, k), zuege: [], tipps: 0, start: p.start }, n = st.s.length, G = n / k;
    const alle = misch(Array.from({ length: 42 }, (_, i) => 'b' + i), r), gruppen = [];
    if (art === 'souvenir') for (let i = 0; i < 3; i++) gruppen.push(['S' + i, 'S' + i]);
    if (art === 'schloss') gruppen.push(['K', 'K']);
    for (let i = 0; gruppen.length < G; i++) {
      if (art === 'zehn') { const a = 1 + i % 5; gruppen.push(['n' + a, 'n' + (10 - a)]); } else gruppen.push(Array(k).fill(alle[i % Math.min(p.sorten, 42)]));
    }
    const wuerfel = misch(st.s.map((_, i) => i), r);
    if (art === 'schloss') wuerfel.slice(0, Math.max(3, Math.round(n * .12))).forEach(i => { st.s[i].zu = 1; });
    if (art === 'nebel') wuerfel.slice(0, Math.round(n * .22)).forEach(i => { st.s[i].nebel = 2 + Math.floor(r() * Math.min(10, G * .4)); });
    if (art === 'verdeckt') wuerfel.slice(0, Math.round(n * .4)).forEach(i => { st.s[i].ver = 1; });
    st.loesung = verteile(st, gruppen, r);
    if (st.loesung) return st;
  }
  throw new Error('Kein lösbares Brett: ' + JSON.stringify(p));
}

const gewonnen = st => st.art === 'souvenir' ? !st.s.some(t => !t.weg && t.g[0] === 'S') : st.s.every(t => t.weg);
function nimm(st, l) { if (l.length !== zuZweit(st.art) || !l.every(i => frei(st, i)) || !passt(st, l)) return false; l.forEach(i => { st.s[i].weg = 1; }); st.zuege.push(l.slice()); return true; }
function zurueck(st) { const l = st.zuege.pop(); if (l) l.forEach(i => { delete st.s[i].weg; }); return l; }

// Alle Gruppen, die gerade weggenommen werden können
function moeglich(st, f = freie(st)) {
  const o = [], k = zuZweit(st.art);
  for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) { if (!passt(st, [f[a], f[b]])) continue;
    if (k === 2) o.push([f[a], f[b]]); else for (let c = b + 1; c < f.length; c++) if (passt(st, [f[a], f[c]])) o.push([f[a], f[b], f[c]]); }
  return o;
}
/* Guter Tipp: spielt jeden möglichen Zug mehrmals in Gedanken weiter und nimmt den, der am weitesten kommt. */
function tipp(st, dauer = 120) {
  const zuege = moeglich(st); if (zuege.length < 2) return zuege[0] || null;
  const r = zufall(st.zuege.length * 7919 + st.s.length), ende = Date.now() + dauer, wert = zuege.map(() => 1e9), n0 = st.zuege.length;
  for (let runde = 0; runde < 60; runde++) for (let i = 0; i < zuege.length; i++) {
    nimm(st, zuege[i]); let m; while (!gewonnen(st) && (m = moeglich(st)).length) nimm(st, m[Math.floor(r() * m.length)]);
    const rest = gewonnen(st) ? 0 : st.s.filter(t => !t.weg).length; while (st.zuege.length > n0) zurueck(st);
    if (rest < wert[i]) wert[i] = rest; if (!rest) return zuege[i]; if (Date.now() > ende) return zuege[wert.indexOf(Math.min(...wert))];
  }
  return zuege[wert.indexOf(Math.min(...wert))];
}
/* Mischt die liegenden Steine neu, immer so, dass es danach aufgeht. Geht das wegen der Form nicht mehr
   (zum Beispiel liegen die letzten beiden aufeinander), werden so viele Züge zurückgenommen wie nötig. */
function mische(st, start) {
  const r = zufall(start); let zurueckgenommen = 0;
  for (;;) {
    const zahl = {}; st.s.forEach(t => { if (!t.weg) zahl[t.g] = (zahl[t.g] || 0) + 1; });
    const k = zuZweit(st.art), gruppen = [];
    if (st.art === 'zehn') for (let a = 1; a <= 5; a++) for (let i = 0; i < (zahl['n' + a] || 0) / (a === 5 ? 2 : 1); i++) gruppen.push(['n' + a, 'n' + (10 - a)]);
    else for (const g in zahl) for (let i = 0; i < zahl[g] / k; i++) gruppen.push(Array(k).fill(g));
    if (verteile(st, gruppen, r)) return zurueckgenommen;
    const nebel = st.s.filter(t => !t.weg && t.nebel > st.zuege.length);
    if (nebel.length) { nebel.forEach(t => { delete t.nebel; }); continue; }
    if (!zurueck(st)) throw new Error('Mischen unmöglich');
    zurueckgenommen++;
  }
}

/* Die Reise: 12 Stationen mit je 15 Etappen. Neue Spielarten kommen nach und nach dazu. */
const STATIONEN = 12, ETAPPEN = 15;
const NEU = { 5: 'verdeckt', 10: 'souvenir', 18: 'merken', 24: 'schloss', 33: 'nebel', 39: 'drilling', 48: 'zehn' };
const GROESSE = 'kkmkmmkmgmkmgmg';
function waehle(topf, r, art) { let l = Object.keys(FIGUREN[topf]); if (art === 'merken') l = l.filter(n => figur(n, 2).length <= 32); return l[Math.floor(r() * l.length)]; }
function sorten(n, art, leicht) { const G = n / zuZweit(art); return Math.max(4, Math.round(G * (leicht ? .35 : .5))); }
const etappen = [];
function etappe(nr) {
  if (etappen[nr]) return etappen[nr];
  const c = Math.floor(nr / ETAPPEN), i = nr % ETAPPEN, r = zufall(nr * 104729 + 17);
  const kennt = Object.keys(NEU).filter(k => +k < nr).map(k => NEU[k]); let art = NEU[nr] || 'klassik';
  if (!NEU[nr] && kennt.length && i % 2 && i !== ETAPPEN - 1) art = kennt[(nr * 5 + (i >> 1)) % kennt.length];
  let g = GROESSE[i]; if (c === 0) g = i < 5 ? 'k' : i === 14 ? 'g' : i % 2 ? 'k' : 'm';
  if (art === 'merken' || NEU[nr] && art !== 'souvenir') g = 'k'; if (art === 'souvenir' && g === 'k') g = 'm'; if ((art === 'drilling' || art === 'zehn') && g === 'g') g = 'm';
  const topf = { k: 'klein', m: 'mittel', g: 'gross' }[g], l = Object.keys(FIGUREN[topf]);
  // Der Reihe nach statt zufällig, damit sich Figuren nicht kurz hintereinander wiederholen
  let f = art === 'merken' ? waehle(topf, r, art) : l[(nr * 3 + c) % l.length];
  if (nr && etappe(nr - 1).figur === f) f = art === 'merken' ? 'Raute' : l[(l.indexOf(f) + 1) % l.length];
  return etappen[nr] = { nr, station: c, etappe: i, art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art, c < 2), start: nr * 7717 + 101, neu: !!NEU[nr] };
}
// Jeder Wochentag hat seine eigene Aufgabe (Sonntag = 0)
function tag(j, m, t) {
  const d = new Date(j, m, t, 12), nr = Math.round(Date.UTC(j, m, t) / 864e5), woche = Math.floor((nr + 3) / 7), r = zufall(nr * 48271 + 5);
  const [art, topf] = [['klassik', 'gross'], ['klassik', 'mittel'], ['verdeckt', 'mittel'], woche % 2 ? ['zehn', 'mittel'] : ['merken', 'klein'], ['souvenir', 'gross'], ['drilling', 'mittel'], woche % 2 ? ['nebel', 'mittel'] : ['schloss', 'mittel']][d.getDay()];
  const l = Object.keys(FIGUREN[topf]), f = art === 'merken' ? waehle(topf, r, art) : l[nr % l.length];
  return { art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art), start: nr * 31 + 7 };
}
function freiesSpiel(groesse, art, start) { const r = zufall(start), topf = art === 'merken' ? 'klein' : groesse, f = waehle(topf, r, art); return { art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art), start }; }

const R = { FIGUREN, ARTEN, STATIONEN, ETAPPEN, NEU, figur, neu, frei, freie, sperre, nimm, zurueck, passt, moeglich, tipp, mische, gewonnen, verschlossen, zuZweit, etappe, tag, freiesSpiel, zufall, misch };
if (typeof module !== 'undefined') module.exports = R; else welt.R = R;
})(this);
