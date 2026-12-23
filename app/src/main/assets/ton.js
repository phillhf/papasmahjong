/* Leise, selbst berechnete Töne: Steine klacken, Paare klingen. Keine Dateien. */
(function (welt) {
'use strict';
let ctx; const Ton = { an: true };
const bereit = () => { if (!Ton.an) return null; try { ctx = ctx || new (welt.AudioContext || welt.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; } catch (e) { return null; } };
function klang(f, wann, dauer, laut, form = 'sine') { const c = bereit(); if (!c) return; const t = c.currentTime + wann, o = c.createOscillator(), g = c.createGain(); o.type = form; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + .008); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dauer + .02); }
Ton.klack = () => { klang(1150, 0, .05, .12, 'triangle'); klang(420, 0, .07, .12, 'triangle'); };
Ton.dumpf = () => klang(170, 0, .1, .14, 'triangle');
const LEITER = [523, 587, 659, 784, 880, 1047]; let schritt = 0;
Ton.paar = () => { const f = LEITER[schritt++ % 6]; klang(f, 0, .5, .13); klang(f * 1.5, .07, .6, .09); klang(1400, 0, .04, .1, 'triangle'); };
Ton.oeffnen = () => [392, 523, 659].forEach((f, i) => klang(f, i * .08, .4, .11));
Ton.sieg = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { klang(f, i * .14, .8, .13); klang(f / 2, i * .14, .8, .06); });
Ton.ruhe = () => { if (ctx) ctx.suspend(); };
welt.Ton = Ton;
})(this);
