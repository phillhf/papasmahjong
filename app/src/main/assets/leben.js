/* Bewegung auf der Karte: Kois, Blüten, Laub, Schnee, Falter, Laternen, Glühwürmchen. Gemalt wird nur, was gerade zu sehen ist, höchstens 30-mal je Sekunde.
   Alle Maße in Einheiten des Gartenbilds (1000 x 1700). */
(function (welt) {
'use strict';
const B = 1000, H = 1700, zuf = (a, b) => a + Math.random() * (b - a), eins = l => l[Math.floor(Math.random() * l.length)];
const KOI = [['#f4f0e6', '#d9541e'], ['#e8661f', '#f7e6d2'], ['#f4c24a', '#e8a528'], ['#f3f0ea', '#c23a22'], ['#f4f0e6', '#33363c']];

/* Ein Koi: Rückgrat als Kette von Punkten, der Schwanz schlägt am stärksten aus */
function koi() { const f = eins(KOI); return { x: zuf(220, 780), y: zuf(150, 1550), w: zuf(0, 6.28), dreh: 0, tempo: zuf(26, 46), ph: zuf(0, 6), g: zuf(.85, 1.25), f, fleck: [zuf(4, 7), zuf(12, 16)] }; }
const BREIT = [4, 7, 9.5, 11, 11.8, 12, 11.8, 11, 10, 8.8, 7.6, 6.4, 5.2, 4.2, 3.2, 2.4];
function koiSchwimmt(k, dt) {
  if (Math.random() < dt * .5) k.dreh = zuf(-.5, .5);
  // Vor dem Ufer zurück zur Mitte drehen
  if (k.x < 210 || k.x > 790 || k.y < 90 || k.y > 1610) { let d = Math.atan2(850 + (k.y - 850) * .8 - k.y, 500 - k.x) - k.w; d = Math.atan2(Math.sin(d), Math.cos(d)); k.dreh = Math.max(-1, Math.min(1, d)); }
  k.w += k.dreh * dt; k.x += Math.cos(k.w) * k.tempo * dt; k.y += Math.sin(k.w) * k.tempo * dt; k.ph += dt * (3 + k.tempo / 12);
}
function koiMalen(c, k) {
  const P = []; let x = k.x, y = k.y, w = k.w + Math.PI; for (let i = 0; i < 16; i++) { P.push([x, y, w]); w += Math.sin(k.ph - i * .42) * .013 * i - k.dreh * .035; x += Math.cos(w) * 5.4 * k.g; y += Math.sin(w) * 5.4 * k.g; }
  const rand = (i, s, m = 1) => { const [a, b, u] = P[i]; return [a + Math.sin(u) * BREIT[i] * k.g * s * m, b - Math.cos(u) * BREIT[i] * k.g * s * m]; };
  const koerper = () => { c.beginPath(); c.moveTo(...rand(0, 1)); for (let i = 1; i < 16; i++) c.lineTo(...rand(i, 1)); for (let i = 15; i >= 0; i--) c.lineTo(...rand(i, -1)); const [a, b, u] = P[0]; c.quadraticCurveTo(a - Math.cos(u) * 9 * k.g, b - Math.sin(u) * 9 * k.g, ...rand(0, 1)); };
  const schwanz = () => { const [a, b, u] = P[15], s = Math.sin(k.ph - 6.6) * .35; c.beginPath(); c.moveTo(a, b); for (const q of [.42, .12, -.12, -.42]) c.lineTo(a + Math.cos(u + q + s) * (Math.abs(q) > .2 ? 26 : 17) * k.g, b + Math.sin(u + q + s) * (Math.abs(q) > .2 ? 26 : 17) * k.g); c.closePath(); };
  c.save(); c.translate(12, 15); c.globalAlpha = .26; c.fillStyle = '#04181c'; koerper(); c.fill(); schwanz(); c.fill(); c.restore();
  c.globalAlpha = .75; c.fillStyle = k.f[0]; schwanz(); c.fill();
  for (const s of [1, -1]) { const [a, b] = rand(4, s), u = P[4][2]; c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(u + s * -1.0) * 17 * k.g, b + Math.sin(u + s * -1.0) * 17 * k.g); c.lineTo(...rand(7, s)); c.fill(); }
  c.globalAlpha = .95; koerper(); c.fill(); c.save(); c.clip(); c.fillStyle = k.f[1]; for (const i of k.fleck) { const [a, b, u] = P[Math.min(15, Math.floor(i))]; c.beginPath(); c.ellipse(a, b, 15 * k.g, 10 * k.g, u, 0, 6.3); c.fill(); } c.strokeStyle = '#ffffff50'; c.lineWidth = 2.5; c.beginPath(); P.slice(1, 13).forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); c.restore(); c.globalAlpha = 1;
}

/* Fallendes von oben gesehen: groß und mit weitem Schatten, solange es hoch ist, dann klein am Boden, dann verblasst es */
const FORM = {
  bluete: c => { c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-9, 2, -7, -8, -1.5, -7); c.lineTo(0, -5); c.lineTo(1.5, -7); c.bezierCurveTo(7, -8, 9, 2, 0, 7); c.fill(); },
  laub: c => { c.beginPath(); for (let i = 0; i < 10; i++) { const w = i * .628 - 1.57, r = i % 2 ? 5 : [13, 11, 8, 8, 11][i / 2]; c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.closePath(); c.fill(); },
  bambus: c => { c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, -4.5, 13, 0); c.quadraticCurveTo(0, 4.5, -13, 0); c.fill(); },
  schnee: c => { c.beginPath(); c.arc(0, 0, 5, 0, 6.3); c.fill(); },
};
function fall(cfg, irgendwann) { const l = zuf(7, 11); return { x: zuf(-60, B), y: zuf(-40, H - 40), t: irgendwann ? zuf(0, l) : 0, l, w: zuf(0, 6.3), dw: zuf(-1, 1), ph: zuf(0, 6), g: zuf(.8, 1.35) * (cfg.gross || 1), f: eins(cfg.farben) }; }
function fallMalen(c, b, cfg) {
  const h = Math.max(0, 1 - b.t / (b.l * .72)), a = Math.min(1, b.t / .8, (b.l - b.t) / 1.6), x = b.x + (1 - h) * 130 + Math.sin(b.ph + b.t * 1.1) * 26 * h, y = b.y + (1 - h) * 60 + Math.cos(b.ph + b.t * .9) * 16 * h, g = b.g * (1 + h * .9), kipp = cfg.art === 'schnee' ? 1 : h ? .35 + .65 * Math.abs(Math.cos(b.ph + b.t * 2)) : .9, d = b.w + b.dw * Math.min(b.t, b.l * .72);
  for (const s of [1, 0]) { c.save(); c.translate(x + s * (3 + h * 34), y + s * (4 + h * 42)); c.rotate(d); c.scale(g, g * kipp); c.globalAlpha = a * (s ? .22 * (1 - h * .5) : cfg.art === 'schnee' ? .9 : 1); c.fillStyle = s ? '#000' : b.f; FORM[cfg.art](c); c.restore(); }
  c.globalAlpha = 1;
}
function falterMalen(c, f, t) {
  const ruht = Math.sin(t * .21 + f.ph) > .72, z = ruht ? f.halt || (f.halt = t) : (f.halt = 0, t); if (!ruht) f.weg = (f.weg || 0) + f.dt; const u = f.weg || 0;
  const x = f.x + Math.sin(u * .33 + f.ph) * 230 + Math.sin(u * 1.7) * 22, y = f.y + Math.cos(u * .27 + f.ph * 2) * 190 + Math.cos(u * 2.1) * 18, w = Math.atan2(f.ax === undefined ? 0 : y - f.ay, f.ax === undefined ? 1 : x - f.ax); if (!ruht && f.ax !== undefined) { const d = Math.atan2(Math.sin(w - f.w), Math.cos(w - f.w)); f.w += d * .12; } f.ax = x; f.ay = y;
  const s = ruht ? .55 + .4 * Math.sin(z * 0 + t * 1.6) : .25 + .75 * Math.abs(Math.sin(t * 9 + f.ph));
  for (const sch of [1, 0]) { c.save(); c.translate(x + sch * (ruht ? 3 : 16), y + sch * (ruht ? 4 : 22)); c.rotate(f.w + 1.57); c.globalAlpha = sch ? .22 : 1; c.fillStyle = sch ? '#000' : f.f;
    for (const q of [1, -1]) { c.save(); c.scale(q * s, 1); c.beginPath(); c.ellipse(9, -5, 10, 8, -.5, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(7, 7, 7, 6, .5, 0, 6.3); c.fill(); if (!sch) { c.fillStyle = '#ffffff90'; c.beginPath(); c.arc(11, -6, 3, 0, 6.3); c.fill(); c.fillStyle = f.f; } c.restore(); }
    if (!sch) { c.fillStyle = '#2a2018'; c.beginPath(); c.ellipse(0, 0, 1.8, 9, 0, 0, 6.3); c.fill(); } c.restore(); }
  c.globalAlpha = 1;
}
const scheine = {}; function schein(farbe) { if (scheine[farbe]) return scheine[farbe]; const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d'), v = c.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, farbe + 'ff'); v.addColorStop(.18, farbe + '90'); v.addColorStop(.5, farbe + '30'); v.addColorStop(1, farbe + '00'); c.fillStyle = v; c.fillRect(0, 0, 128, 128); return scheine[farbe] = k; }

function szene(leinwand, cfg, lampen) {
  const c = leinwand.getContext('2d'), s = { cfg, koi: Array.from({ length: cfg.koi || 0 }, koi), ringe: [], fall: cfg.fall ? Array.from({ length: cfg.fall.zahl }, () => fall(cfg.fall, true)) : [], falter: Array.from({ length: cfg.falter || 0 }, (_, i) => ({ x: zuf(300, 700), y: H * (i + .5) / cfg.falter, ph: zuf(0, 6), w: zuf(0, 6), f: eins(['#f7f1dc', '#f2c14a', '#7fb0e6', '#ef9a5a']) })), gluh: Array.from({ length: cfg.gluh || 0 }, () => ({ x: zuf(60, 940), y: zuf(60, 1640), ph: zuf(0, 6), v: zuf(.5, 1.1) })), wasser: null };
  if (cfg.wasser) { const i = new Image(); i.onload = () => { s.wasser = i; }; i.src = cfg.wasser; }
  s.male = (t, dt) => {
    const b = leinwand.clientWidth, h = leinwand.clientHeight, q = Math.min(1.5, devicePixelRatio || 1); if (!b) return; if (leinwand.width !== Math.round(b * q)) { leinwand.width = Math.round(b * q); leinwand.height = Math.round(h * q); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, leinwand.width, leinwand.height); c.setTransform(leinwand.width / B, 0, 0, leinwand.height / H, 0, 0);
    if (s.wasser) { // Kois und Wasserringe nur dort, wo das Wasser offen liegt: Sie schwimmen unter Steg und Blättern hindurch
      for (const k of s.koi) { koiSchwimmt(k, dt); koiMalen(c, k); } if (Math.random() < dt * .7) s.ringe.push({ x: zuf(200, 800), y: zuf(80, 1620), t: 0 }); s.ringe = s.ringe.filter(r => (r.t += dt) < 3.2);
      c.strokeStyle = '#ffffff'; for (const r of s.ringe) for (const z of [0, .5]) if (r.t > z) { c.globalAlpha = .34 * (1 - r.t / 3.2); c.lineWidth = 2.4; c.beginPath(); c.arc(r.x, r.y, (r.t - z) * 24, 0, 6.3); c.stroke(); } c.globalAlpha = 1;
      c.globalCompositeOperation = 'destination-in'; c.drawImage(s.wasser, 0, 0, B, H); c.globalCompositeOperation = 'source-over'; }
    if (cfg.licht) { const g = schein('#ffb860'); c.globalCompositeOperation = 'lighter'; lampen.forEach(([x, y], i) => { const f = .5 + .28 * Math.sin(t * 1.7 + i * 2.1) + .22 * Math.sin(t * 5.3 + i * 4.7) * Math.sin(t * 2.9 + i); c.globalAlpha = cfg.licht * Math.max(.05, f); const r = 105 + 14 * f; c.drawImage(g, x * 10 - r, y * 17 - r, 2 * r, 2 * r); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    s.fall.forEach((b, i) => { b.t += dt; if (b.t >= b.l) b = s.fall[i] = fall(cfg.fall); fallMalen(c, b, cfg.fall); });
    for (const f of s.falter) { f.dt = dt; falterMalen(c, f, t); }
    if (s.gluh.length) { const g = schein('#f4e27a'); c.globalCompositeOperation = 'lighter'; for (const f of s.gluh) { const a = Math.max(0, Math.sin(t * f.v + f.ph)) ** 2; if (a < .02) continue; c.globalAlpha = a; const x = f.x + Math.sin(t * .23 + f.ph) * 60, y = f.y + Math.cos(t * .19 + f.ph * 2) * 60; c.drawImage(g, x - 24, y - 24, 48, 48); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  };
  return s;
}

const Leben = { an: true, laeuft: false, bilder: 0 }; let sicht = null;
/* Startet die Bewegung auf der gerade gezeigten Karte. Endet von selbst, sobald die Karte weg ist. */
Leben.start = (karte, gaerten, lampen) => {
  if (sicht) sicht.disconnect(); sicht = null; const alle = [...karte.querySelectorAll('.leben')]; if (!Leben.an || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const szenen = new Map(), da = new Set(); sicht = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) da.add(x.target); else { da.delete(x.target); x.target.width = x.target.height = 1; } }), { root: karte }); alle.forEach(x => sicht.observe(x));
  const meine = sicht; let vor = 0, kosten = 0; // kosten = Zeit je Bild. Schwache Geräte malen seltener, damit das Blättern und Tippen flüssig bleibt
  const takt = zeit => { if (meine !== sicht || !karte.isConnected) { Leben.laeuft = sicht !== meine && Leben.laeuft; if (sicht === meine) { sicht.disconnect(); sicht = null; Leben.laeuft = false; } return; }
    requestAnimationFrame(takt); if (zeit - vor < Math.max(31, Math.min(250, kosten * 5))) return; const los = performance.now(); const dt = Math.min(.1, (zeit - vor) / 1000); vor = zeit; for (const l of da) { const c = +l.dataset.garten; if (!szenen.has(l)) szenen.set(l, szene(l, gaerten[c].leben, lampen[c])); szenen.get(l).male(zeit / 1000, dt); } kosten = kosten * .8 + (performance.now() - los) * .2; Leben.bilder++; };
  Leben.laeuft = true; requestAnimationFrame(takt);
};
Leben.szene = szene; welt.Leben = Leben;
})(this);
