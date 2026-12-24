/* Leise, selbst berechnete Töne: Steine klacken, Paare klingen, Gärten rauschen und zirpen. Keine Dateien. */
(function (welt) {
'use strict';
let ctx; const Ton = { an: true };
const hole = () => { try { ctx = ctx || new (welt.AudioContext || welt.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch (e) { return null; } }, bereit = () => Ton.an ? hole() : null;
function klang(f, wann, dauer, laut, form = 'sine') { const c = bereit(); if (!c) return; const t = c.currentTime + wann, o = c.createOscillator(), g = c.createGain(); o.type = form; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dauer + .02); }
Ton.klack = () => { klang(1150, 0, .05, .12, 'triangle'); klang(420, 0, .07, .12, 'triangle'); };
Ton.dumpf = () => klang(170, 0, .1, .14, 'triangle');
const LEITER = [523, 587, 659, 784, 880, 1047]; let schritt = 0;
Ton.paar = () => { const f = LEITER[schritt++ % 6]; klang(f, 0, .5, .13); klang(f * 1.5, .07, .6, .09); klang(1400, 0, .04, .1, 'triangle'); };
Ton.oeffnen = () => [392, 523, 659].forEach((f, i) => klang(f, i * .08, .4, .11));
Ton.truhe = () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => { klang(f, .1 + i * .11, 1.1, .1); klang(f * 2, .14 + i * .11, .7, .035); });
Ton.sieg = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { klang(f, i * .14, .8, .13); klang(f / 2, i * .14, .8, .06); });

/* ---------- Gartenklänge ---------- */
const zuf = (a, b) => a + Math.random() * (b - a), eins = l => l[Math.floor(Math.random() * l.length)];
/* Acht Sekunden weiches Rauschen, Ende und Anfang gehen ineinander über, damit die Schleife nicht knackt */
const puffer = new WeakMap(); function rauschen(c) {
  if (puffer.has(c)) return puffer.get(c); const n = c.sampleRate * 8, m = c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), roh = new Float32Array(n + m); let p = 0, q = 0, r = 0;
  for (let i = 0; i < n + m; i++) { const w = Math.random() * 2 - 1; p = .99765 * p + w * .099; q = .963 * q + w * .2965; r = .57 * r + w * 1.0527; roh[i] = (p + q + r + w * .1848) * .11; }
  for (let i = 0; i < n; i++) { const t = i / m; d[i] = t < 1 ? roh[i] * Math.sqrt(t) + roh[n + i] * Math.sqrt(1 - t) : roh[i]; } puffer.set(c, b); return b;
}
/* Dauerklänge: gefiltertes Rauschen, dessen Stärke und Farbe langsam wandern. [Filter, Frequenz, Güte, Lautstärke, Schwankung, Dauer einer Welle] */
const DAUER = {
  bach: [['bandpass', 620, .7, .11, .2, 5], ['bandpass', 1900, .9, .05, .35, 3.1]], see: [['lowpass', 420, .5, .13, .6, 8], ['bandpass', 1300, .6, .018, .7, 8]],
  wind: [['bandpass', 380, .8, .13, .65, 11], ['bandpass', 900, 1.2, .03, .8, 7]], laub: [['highpass', 2600, .4, .045, .75, 6], ['bandpass', 500, .6, .05, .6, 9]], feuer: [['lowpass', 260, .6, .07, .3, 4]],
};
function ton(c, ziel, t, f, dauer, laut, { an = .01, form = 'sine', bis = f } = {}) { const o = c.createOscillator(), g = c.createGain(); o.type = form; o.frequency.setValueAtTime(f, t); if (bis !== f) o.frequency.exponentialRampToValueAtTime(bis, t + dauer * .8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setTargetAtTime(0, t + an, (dauer - an) / 5); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer); }
/* Einzelne Klänge ab und zu: [kürzeste, längste Pause in Sekunden, Klang] */
const EINZEL = {
  schale: [14, 26, (c, z, t) => { const f = eins([196, 220, 261.6]); [[1, .075, 9], [1.004, .05, 9], [2.76, .03, 6], [5.4, .01, 3.5]].forEach(([m, l, d]) => ton(c, z, t, f * m, d, l, { an: .03 })); }],
  spiel: [6, 15, (c, z, t) => { const n = 3 + Math.floor(Math.random() * 4); let q = t; for (let i = 0; i < n; i++) { const f = eins([1046, 1175, 1319, 1568, 1760, 2093]); ton(c, z, q, f, 2.4, .02); ton(c, z, q, f * 2.76, .9, .006); q += zuf(.09, .5); } }],
  voegel: [3, 9, (c, z, t) => { const f = zuf(2300, 3400), n = 2 + Math.floor(Math.random() * 4), auf = Math.random() < .5; let q = t; for (let i = 0; i < n; i++) { ton(c, z, q, f * zuf(.94, 1.06), .13, .035, { an: .02, bis: f * (auf ? 1.28 : .8) }); q += zuf(.13, .24); } }],
  grillen: [1.2, 3.2, (c, z, t) => { const f = zuf(4000, 4500), l = zuf(.005, .011); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) ton(c, z, t + k * .27 + i * .034, f, .03, l, { an: .008 }); }],
  tropfen: [1.5, 5, (c, z, t) => { const f = zuf(480, 900); ton(c, z, t, f, .16, .035, { an: .004, bis: f * 1.9 }); }],
  bambus: [11, 22, (c, z, t) => { for (const [d, l] of [[0, 1], [.19, .35]]) { ton(c, z, t + d, 520, .16, .075 * l, { an: .003, form: 'triangle', bis: 330 }); ton(c, z, t + d, 1240, .07, .03 * l, { an: .002 }); } }],
  eule: [15, 32, (c, z, t) => { for (const [d, l] of [[0, .22], [.42, .2], [.75, .6]]) ton(c, z, t + d, 392, l + .25, .03, { an: .07, bis: 368 }); }],
  frosch: [6, 16, (c, z, t) => { const f = zuf(300, 420); for (let i = 0; i < 6; i++) ton(c, z, t + i * .045, f, .05, .022, { an: .006, form: 'triangle' }); }],
  glocke: [9, 18, (c, z, t) => { for (let i = 0; i < 3; i++) [[1, .035, 5], [2.4, .012, 3], [3.9, .006, 2]].forEach(([m, l, d]) => ton(c, z, t + i * 1.15, 523 * m, d, l, { an: .006 })); }],
  knistern: [.15, .9, (c, z, t) => ton(c, z, t, zuf(1200, 3200), .03, zuf(.004, .016), { an: .001, form: 'square' })],
};
/* Baut eine Klangkulisse. So lassen sich Klänge auch ohne Lautsprecher berechnen und messen. */
function kulisse(c, ziel, liste) {
  const aus = c.createGain(), quellen = [], naechste = {}; aus.connect(ziel);
  for (const n of liste) { for (const [art, f, q, leise, schwank, welle] of DAUER[n] || []) { const laut = leise * 2.3; const s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); s.buffer = rauschen(c); s.loop = true; s.playbackRate.value = zuf(.96, 1.04); fi.type = art; fi.frequency.value = f; fi.Q.value = q; g.gain.value = laut * (1 - schwank / 2); l.frequency.value = 1 / (welle * zuf(.9, 1.15)); lg.gain.value = laut * schwank / 2; l.connect(lg).connect(g.gain); s.connect(fi).connect(g).connect(aus); s.start(0, zuf(0, 7)); l.start(); quellen.push(s, l); } if (EINZEL[n]) naechste[n] = c.currentTime + zuf(.6, EINZEL[n][0]); }
  return { aus, plane(bis) { for (const n in naechste) while (naechste[n] < bis) { EINZEL[n][2](c, aus, Math.max(naechste[n], c.currentTime + .02)); naechste[n] = Math.max(naechste[n], c.currentTime) + zuf(EINZEL[n][0], EINZEL[n][1]); } }, ende(t) { quellen.forEach(q => q.stop(t)); } };
}
const Klang = { an: true, name: '', kulisse, DAUER, EINZEL }; let jetzt = null, wecker = 0;
/* Wechselt die Klangkulisse mit weichem Übergang. Ohne Liste wird es still. */
Klang.setze = (name, liste) => {
  if (!Klang.an) { name = ''; liste = null; } if (name === Klang.name) return; if (!name && !jetzt) { Klang.name = ''; return; } const c = hole(); if (!c) return; Klang.name = name; const t = c.currentTime;
  if (jetzt) { const a = jetzt; a.aus.gain.cancelScheduledValues(t); a.aus.gain.setTargetAtTime(0, t, .5); a.ende(t + 3); setTimeout(() => a.aus.disconnect(), 3200); jetzt = null; } clearInterval(wecker); if (!liste) return;
  jetzt = kulisse(c, c.destination, liste); jetzt.aus.gain.setValueAtTime(0, t); jetzt.aus.gain.setTargetAtTime(1, t + .1, .9); const k = jetzt, plan = () => { if (c.state === 'running') k.plane(c.currentTime + 2.5); }; plan(); wecker = setInterval(plan, 1000);
};
Ton.ruhe = () => { if (ctx) ctx.suspend(); };
Ton.weiter = () => { if (ctx && Klang.name) ctx.resume(); };
welt.Ton = Ton; welt.Klang = Klang;
})(this);
