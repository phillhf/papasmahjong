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
  // Zur Jahreszeit: kommen in den Tagesaufgaben und in der Auswahl vor, nicht auf der Reise
  zeit: {
    'Stern': '...#.../..###../#######/.#####./.#####./##...##|#/#####/###/###|1x3', 'Kerze': '#/#/###/###/###/###/#####|#/#/###/###/###/#|1x4|1x3', 'Geschenk': '##.##/.###./#######/#######/#######/#######|###/#####/#####/#####|3x3|1x2',
    'Glocke': '...#.../..###../..###../.#####./.#####./#######/#######/...#...|###/###/#####/#####|3x3|1x2', 'Kleeblatt': '##.##/#####/.###./#####/##.##/..#../..#..|#.#/###/#.#|1x1', 'Hufeisen': '.#####./#######/##...##/##...##/##...##/##...##/###.###|.###./#####/#...#/#...#/#...#/#...#|3x1',
    'Osterei': '..#../.###./#####/#####/#####/.###.|#/###/###/###|2x2|1x1', 'Hase': '.#...#./.##.##./.##.##./.#####./#######/#######/.#####./..###..|#...#/#...#/.###./#####/#####/.###.|3x2|1x1', 'Osternest': '.#####./#######/#######/#######/#######/.#####.|#####/#.#.#/#.#.#/#####|1x2',
    'Eiswaffel': '.###./#####/#####/.###./.###./..#../..#..|###/###/###/#/#|1x2', 'Sonne': '#..#..#/.#####./.#####./#######/.#####./.#####./#..#..#|.###./#####/#####/#####/.###.|3x3|1x1',
    'Pilz': '.###./#####/#####/.###./.###./.###.|###/###/###/#/#|2x1', 'Ahornblatt': '...#.../.#.#.#./#######/.#####./#######/..###../...#...|..#../#####/.###./#####/..#..|3x3|1x1', 'Kürbis': '...#.../.#####./#######/#######/#######/.#####.|#/###/#####/#####/.###.|3x2|1x1',
    'Schneeflocke': '#.#.#/.###./#####/.###./#.#.#|3x3|2x2|1x1', 'Schneemann': '..###../..###../.#####./.#####./#######/#######/.#####.|###/###/#####/#####/#####|#/#/3x3',
    'Tulpe': '#.#.#/#####/#####/.###./..#../.###./..#..|###/###/#|1x2',
  },
};
function lage(text) {
  const m = /^(\d+)x(\d+)$/.exec(text), reihen = m ? Array(+m[2]).fill('#'.repeat(+m[1])) : text.split('/');
  return { b: Math.max(...reihen.map(r => r.length)), h: reihen.length, reihen };
}
const ueber = (a, b) => Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
/* Baut eine Figur aus Steinen mit halben Schritten: ein Stein ist 2 breit und 2 hoch. Die Zahl der Steine ist durch „teiler“ teilbar. */
function figur(name, teiler) {
  const text = FIGUREN.klein[name] || FIGUREN.mittel[name] || FIGUREN.gross[name] || FIGUREN.zeit[name], lagen = text.split('|').map(lage), s = [];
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
  blitz: { name: 'Blitzsteine', kurz: 'Räume die Blitzsteine ab, bevor ihr Zähler abläuft.', regel: 'Auf den blauen Blitzsteinen steht eine Zahl. Sie sinkt mit jedem Paar, das du wegnimmst. Eine Uhr läuft nicht, du hast alle Zeit der Welt. Erlischt ein Blitz, spielst du einfach weiter, nur Gold gibt es dann nicht.' },
  serie: { name: 'Serien', kurz: 'Gleiche Farben nacheinander bringen mehr Punkte.', regel: 'Die Steine sind weiß, blau oder rot. Ein Paar bringt 100 Punkte. Nimmst du danach wieder ein Paar derselben Farbe, gibt es 200, dann 300 und so weiter bis 500. Hast du das Punktziel erreicht, ist es geschafft.' },
};
const zuZweit = art => art === 'drilling' ? 3 : 2;
const paarig = (st, a, b) => st.art === 'zehn' ? +st.s[a].g[1] + +st.s[b].g[1] === 10 : st.s[a].g === st.s[b].g;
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
// Gleiche Regel wie sperre(), aber ohne Begründung und damit viel schneller
const liegt = (st, l) => { for (const j of l) if (!st.s[j].weg) return true; return false; };
function frei(st, i) { const t = st.s[i]; if (t.weg) return false; const n = nachbarn(st)[i]; return !liegt(st, n.auf) && !(liegt(st, n.li) && liegt(st, n.re)) && !(t.zu && verschlossen(st)) && !(t.nebel > st.zuege.length); }
/* Blitzsteine: Wie viele sind erloschen? Ergibt sich allein aus den Zügen, „Zurück“ zündet sie also wieder an. */
function erloschen(st) { const wann = {}; st.zuege.forEach((l, n) => l.forEach(i => { wann[i] = n; })); return st.s.filter((t, i) => t.blitz && (t.weg ? wann[i] >= t.blitz : st.zuege.length >= t.blitz)).length; }
/* Serien: Jedes Bild hat eine feste Farbe. Punkte ergeben sich allein aus den Zügen. */
const FARBEN = ['weiss', 'eis', 'rot'], farbe = g => FARBEN[+g.slice(1) % 3];
function serie(st) { let punkte = 0, laenge = 0, f = '', plus = 0; for (const l of st.zuege) { const n = farbe(st.s[l[0]].g); laenge = n === f ? laenge + 1 : 1; f = n; plus = 100 * Math.min(5, laenge); punkte += plus; } return { punkte, laenge, farbe: f, plus }; }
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

/* Neues Brett. p: { figur, art, sorten (Zahl verschiedener Bilder), start (Startwert), stufe (0 leicht, 1 mittel, 2 schwer) } */
function neu(p) {
  if (p.stufe !== 0 && p.stufe !== 2 || p.art === 'merken' || p.art === 'serie') return lege(p);
  /* Leicht und schwer: mehrere Bretter legen und jedes ein paar Mal blind durchspielen. Leicht ist das, was am häufigsten
     von selbst aufgeht, schwer das mit den meisten Sackgassen. Viele verschiedene Bilder allein machen es nicht schwerer. */
  let best = null, wert = 0;
  for (let q = 0; q < 6; q++) {
    const st = lege({ ...p, start: p.start + q * 7919 }), r = zufall(p.start + q); let w = 0;
    for (let i = 0; i < 8; i++) { let m; while (!gewonnen(st) && (m = moeglich(st)).length) nimm(st, m[Math.floor(r() * m.length)]); w += gewonnen(st) ? 1 : -st.s.filter(t => !t.weg).length / st.s.length; while (zurueck(st)); }
    if (p.stufe) w = -w; if (!best || w > wert) { best = st; wert = w; }
  }
  best.start = p.start; return best;
}
function lege(p) {
  const r = zufall(p.start), art = p.art, k = zuZweit(art), stufe = p.stufe === undefined ? 1 : p.stufe, mal = [.6, 1, 1.4][stufe];
  for (let runde = 0; runde < 20; runde++) {
    const st = { figur: p.figur, art, s: figur(p.figur, k), zuege: [], tipps: 0, start: p.start }, n = st.s.length, G = n / k;
    const alle = misch(Array.from({ length: 42 }, (_, i) => 'b' + i), r), gruppen = [];
    if (art === 'serie') { const f = FARBEN.map(x => alle.filter(g => farbe(g) === x)); for (let i = 0; i < 42; i++) alle[i] = f[i % 3][Math.floor(i / 3)]; }
    if (art === 'souvenir') for (let i = 0; i < 3; i++) gruppen.push(['S' + i, 'S' + i]);
    if (art === 'schloss') gruppen.push(['K', 'K']);
    for (let i = 0; gruppen.length < G; i++) {
      if (art === 'zehn') { const a = 1 + i % 5; gruppen.push(['n' + a, 'n' + (10 - a)]); } else gruppen.push(Array(k).fill(alle[i % Math.min(p.sorten, 42)]));
    }
    const wuerfel = misch(st.s.map((_, i) => i), r);
    if (art === 'schloss') wuerfel.slice(0, Math.max(3, Math.round(n * .12 * mal))).forEach(i => { st.s[i].zu = 1; });
    if (art === 'nebel') wuerfel.slice(0, Math.round(n * .22 * mal)).forEach(i => { st.s[i].nebel = 2 + Math.floor(r() * Math.min(10, G * .4)); });
    if (art === 'verdeckt') wuerfel.slice(0, Math.round(n * .4 * mal)).forEach(i => { st.s[i].ver = 1; });
    st.loesung = verteile(st, gruppen, r);
    if (!st.loesung) continue;
    if (art === 'blitz') zuende(st, stufe); if (art === 'serie') st.ziel = punktziel(st, stufe, r);
    return st;
  }
  throw new Error('Kein lösbares Brett: ' + JSON.stringify(p));
}

/* Setzt Zähler auf Paare des sicheren Lösungswegs, mit Reserve. So ist jeder Blitz zu schaffen. Bevorzugt Steine, die von Anfang an offen daliegen. */
function zuende(st, stufe) {
  const L = st.loesung, G = L.length, N = nachbarn(st), zahl = G < 18 ? 3 : G < 32 ? 4 : 5, reserve = Math.max(3, Math.round(G * [.4, .25, .12][stufe]));
  for (let q = 0; q < zahl; q++) {
    const von = Math.floor(G * (.08 + .62 * q / zahl)), bis = Math.max(von + 1, Math.floor(G * (.08 + .62 * (q + 1) / zahl))); let best = von, wert = 99;
    for (let j = von; j < bis; j++) { const w = L[j].reduce((a, i) => a + N[i].auf.length, 0); if (w < wert) { wert = w; best = j; } }
    L[best].forEach(i => { st.s[i].blitz = Math.min(G - 1, best + 1 + reserve); });
  }
}
/* Punktziel: ein Anteil dessen, was beim besten von mehreren gedachten Spielen herauskommt, also sicher erreichbar. */
function punktziel(st, stufe, r) {
  let best = 0; st.ziel = Infinity;
  for (let q = 0; q < 12; q++) { let m; while ((m = moeglich(st)).length) { const f = serie(st).farbe, g = m.filter(l => farbe(st.s[l[0]].g) === f), w = g.length ? g : m; nimm(st, w[Math.floor(r() * w.length)]); } best = Math.max(best, serie(st).punkte); while (zurueck(st)); }
  return Math.round(best * [.5, .65, .8][stufe] / 100) * 100;
}

const geschafft = st => st.art !== 'serie' || serie(st).punkte >= st.ziel;
// Gold gibt es ohne Tipp, ohne Mischen, ohne erloschenen Blitz und mit erreichtem Punktziel
const gold = st => !st.tipps && !erloschen(st) && geschafft(st);
const gewonnen = st => st.art === 'serie' && geschafft(st) || st.art === 'souvenir' ? !st.s.some(t => !t.weg && t.g[0] === 'S') : st.s.every(t => t.weg);
function nimm(st, l) { if (l.length !== zuZweit(st.art) || !l.every(i => frei(st, i)) || !passt(st, l)) return false; l.forEach(i => { st.s[i].weg = 1; }); st.zuege.push(l.slice()); return true; }
function zurueck(st) { const l = st.zuege.pop(); if (l) l.forEach(i => { delete st.s[i].weg; }); return l; }

// Alle Gruppen, die gerade weggenommen werden können
function moeglich(st, f = freie(st)) {
  const o = [], k = zuZweit(st.art);
  for (let a = 0; a < f.length; a++) for (let b = a + 1; b < f.length; b++) { if (!paarig(st, f[a], f[b])) continue;
    if (k === 2) o.push([f[a], f[b]]); else for (let c = b + 1; c < f.length; c++) if (paarig(st, f[a], f[c])) o.push([f[a], f[b], f[c]]); }
  return o;
}
/* Guter Tipp: spielt jeden möglichen Zug mehrmals in Gedanken weiter und nimmt den, der am weitesten kommt. */
function tipp(st, dauer = 120) {
  const zuege = moeglich(st); if (zuege.length < 2) return zuege[0] || null;
  // Dringende Blitze und passende Farben zuerst ansehen
  if (st.art === 'blitz') { const d = l => Math.min(...l.map(i => st.s[i].blitz > st.zuege.length ? st.s[i].blitz : 999)); zuege.sort((a, b) => d(a) - d(b)); }
  if (st.art === 'serie') { const f = serie(st).farbe, d = l => farbe(st.s[l[0]].g) === f ? 0 : 1; zuege.sort((a, b) => d(a) - d(b)); }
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
const NEU = { 5: 'verdeckt', 10: 'souvenir', 18: 'merken', 24: 'schloss', 33: 'nebel', 39: 'drilling', 48: 'zehn', 63: 'blitz', 78: 'serie' };
const GROESSE = 'kkmkmmkmgmkmgmg';
function waehle(topf, r, art) { let l = Object.keys(FIGUREN[topf]); if (art === 'merken') l = l.filter(n => figur(n, 2).length <= 32); return l[Math.floor(r() * l.length)]; }
function sorten(n, art, leicht, stufe = 1) { const G = n / zuZweit(art); return Math.max(4, Math.round(G * (leicht ? .35 : (art === 'merken' ? [.3, .5, .85] : [.35, .5, .5])[stufe]))); }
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
/* Drei Aufgaben je Tag: 0 leicht, 1 mittel, 2 knifflig, immer drei verschiedene Spielarten.
   Die mittlere ist die alte Tagesaufgabe, damit schon geschaffte Tage stimmen: Jeder Wochentag hat seine eigene (Sonntag = 0). */
function grundtag(j, m, t, teil) {
  if (teil !== 1) {
    const nr = Math.round(Date.UTC(j, m, t) / 864e5), r = zufall(nr * 7349 + teil), mitte = grundtag(j, m, t, 1), leicht = teil ? grundtag(j, m, t, 0) : null, andere = [mitte, leicht].filter(Boolean);
    const l = (teil ? ['blitz', 'nebel', 'serie', 'schloss', 'blitz', 'drilling', 'verdeckt', 'zehn'] : ['klassik', 'serie', 'verdeckt', 'klassik', 'souvenir', 'blitz']);
    let q = nr; while (andere.some(a => a.art === l[q % l.length])) q++;
    const art = l[q % l.length], topf = teil ? ['drilling', 'zehn'].includes(art) ? 'mittel' : 'gross' : art === 'souvenir' ? 'mittel' : 'klein';
    let f; do f = waehle(topf, r, art); while (andere.some(a => a.figur === f));
    return { art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art, false, teil), start: nr * 31 + 7 + (teil + 1) * 1e6, stufe: teil };
  }
  const d = new Date(j, m, t, 12), nr = Math.round(Date.UTC(j, m, t) / 864e5), woche = Math.floor((nr + 3) / 7), r = zufall(nr * 48271 + 5);
  const [art, topf] = [['klassik', 'gross'], ['klassik', 'mittel'], ['verdeckt', 'mittel'], woche % 2 ? ['zehn', 'mittel'] : ['merken', 'klein'], ['souvenir', 'gross'], ['drilling', 'mittel'], woche % 2 ? ['nebel', 'mittel'] : ['schloss', 'mittel']][d.getDay()];
  const l = Object.keys(FIGUREN[topf]), f = art === 'merken' ? waehle(topf, r, art) : l[nr % l.length];
  return { art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art), start: nr * 31 + 7 };
}
/* Ostersonntag nach der gregorianischen Osterformel */
function ostern(j) { const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = Math.floor((a + 11 * d + 22 * e) / 451), n = d + e - 7 * f + 114; return Date.UTC(j, Math.floor(n / 31) - 1, n % 31 + 1) / 864e5; }
/* Welche Zeit im Jahr ist es? An Festtagen haben alle Aufgaben eine passende Figur, sonst nur am Wochenende, damit es abwechslungsreich bleibt. */
const ZEITEN = {
  weihnacht: { bild: 'j-weihnacht', klein: ['Stern', 'Kerze'], gross: ['Tanne', 'Geschenk', 'Glocke'] }, neujahr: { bild: 'j-neujahr', klein: ['Kleeblatt', 'Stern'], gross: ['Hufeisen', 'Glocke'] }, ostern: { bild: 'j-ostern', klein: ['Osterei', 'Blüte'], gross: ['Hase', 'Osternest'] },
  winter: { bild: 'z-schnee', klein: ['Schneeflocke', 'Stern'], gross: ['Schneemann', 'Haus', 'Tanne'] }, fruehling: { bild: 'kyoto', klein: ['Tulpe', 'Blüte'], gross: ['Schmetterling', 'Herz', 'Seerose'] }, sommer: { bild: 'j-sommer', klein: ['Eiswaffel', 'Welle'], gross: ['Sonne', 'Segelboot', 'Fisch'] }, herbst: { bild: 'z-ahorn', klein: ['Pilz', 'Laterne'], gross: ['Ahornblatt', 'Kürbis', 'Drachen'] },
};
function jahreszeit(j, m, t) {
  const md = (m + 1) * 100 + t, nr = Math.round(Date.UTC(j, m, t) / 864e5), o = nr - ostern(j), z = (art, name, fest) => ({ art, name, fest: !!fest, ...ZEITEN[art] });
  if (md >= 1224 && md <= 1226) return z('weihnacht', 'Weihnachten', 1); if (md === 1231) return z('neujahr', 'Silvester', 1); if (md === 101) return z('neujahr', 'Neujahr', 1);
  if (o >= -2 && o <= 1) return z('ostern', 'Ostern', 1); if (o >= -14 && o <= 7) return z('ostern', 'Osterzeit'); if (md >= 1201 && md < 1224) return z('weihnacht', 'Advent');
  return md >= 1201 || m < 2 ? z('winter', 'Winter') : m < 5 ? z('fruehling', 'Frühling') : m < 8 ? z('sommer', 'Sommer') : z('herbst', 'Herbst');
}
function tag(j, m, t, teil = 1) {
  const p = grundtag(j, m, t, teil), z = jahreszeit(j, m, t), nr = Math.round(Date.UTC(j, m, t) / 864e5); if (p.art === 'merken' || !z.fest && (nr + 3) % 7 < 5) return p;
  const l = teil ? z.gross : z.klein, f = l[(nr + teil) % l.length]; return { ...p, figur: f, sorten: sorten(figur(f, zuZweit(p.art)).length, p.art, false, teil) };
}
function freiesSpiel(groesse, art, start, stufe = 1, wunsch) { const r = zufall(start), topf = art === 'merken' ? 'klein' : groesse, f = wunsch || waehle(topf, r, art); return { art, figur: f, sorten: sorten(figur(f, zuZweit(art)).length, art, false, stufe), start, stufe }; }

const R = { FIGUREN, ARTEN, STATIONEN, ETAPPEN, NEU, figur, neu, frei, freie, sperre, nimm, zurueck, passt, moeglich, tipp, mische, gewonnen, geschafft, gold, erloschen, serie, farbe, verschlossen, zuZweit, etappe, tag, jahreszeit, ostern, freiesSpiel, zufall, misch };
if (typeof module !== 'undefined') module.exports = R; else welt.R = R;
})(this);
