/* Spielstand prüfen: Eine Datei von außen darf nur Werte liefern, die das Spiel kennt. Alles andere fällt weg. Ohne Bildschirm, damit es testbar ist. */
(function (welt) {
'use strict';
const R = typeof module !== 'undefined' ? require('./regeln.js') : welt.R, KENNUNG = 'papas-mahjong';
const zahl = (x, max, min = 0) => Number.isFinite(x) && x >= min && x <= max ? Math.floor(x) : null, istObjekt = o => !!o && typeof o === 'object' && !Array.isArray(o), eintraege = o => istObjekt(o) ? Object.entries(o) : [];
const TAG = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, STEIN = /^([bSn]\d{1,2}|K)$/, FIGUREN = new Set(Object.values(R.FIGUREN).flatMap(Object.keys)), MUSTER = ['kiesel', 'moos', 'koralle', 'bambus', 'kirsche', 'tee', 'ahorn', 'reis', 'lotus', 'lack', 'eis', 'mond'];
/* Ein angefangenes Brett. Bei der kleinsten Unstimmigkeit wird es weggelassen, die Etappe beginnt dann einfach neu. */
function lauf(l, platz) {
  if (!istObjekt(l) || !istObjekt(l.st) || !istObjekt(l.p) || !R.ARTEN[l.st.art] || !FIGUREN.has(l.st.figur) || !Array.isArray(l.st.s) || l.st.s.length > 200 || !Array.isArray(l.st.zuege)) return null;
  const n = l.st.s.length, s = [], stufe = q => q === undefined ? undefined : zahl(q, 2);
  for (const t of l.st.s) { if (!istObjekt(t) || typeof t.g !== 'string' || !STEIN.test(t.g)) return null; const o = { x: zahl(t.x, 40), y: zahl(t.y, 40), z: zahl(t.z, 12), g: t.g }; if (o.x === null || o.y === null || o.z === null) return null; for (const k of ['weg', 'zu', 'ver']) if (t[k]) o[k] = 1; for (const k of ['nebel', 'blitz']) if (t[k]) { o[k] = zahl(t[k], 999, 1); if (!o[k]) return null; } s.push(o); }
  const zuege = l.st.zuege.map(z => Array.isArray(z) ? z.map(i => zahl(i, n - 1)) : [null]); if (zuege.flat().includes(null)) return null; const weg = zuege.flat(); if (new Set(weg).size !== weg.length || s.some((t, i) => !!t.weg !== weg.includes(i))) return null;
  const st = { figur: l.st.figur, art: l.st.art, s, zuege, tipps: zahl(l.st.tipps, 1e6) || 0, start: zahl(l.st.start, 1e13) || 1 }; if (st.art === 'serie') { st.ziel = zahl(l.st.ziel, 1e6, 1); if (!st.ziel) return null; }
  const p = { art: st.art, figur: st.figur, sorten: zahl(l.p.sorten, 42, 1) || 12, start: st.start }; if (stufe(l.p.stufe) !== undefined && stufe(l.p.stufe) !== null) p.stufe = stufe(l.p.stufe);
  if (platz === 'reise') { const nr = zahl(l.nr, 179); return nr === null ? null : { wo: 'reise', nr, p, st }; } if (platz === 'frei') return { wo: 'frei', nr: zahl(l.nr, 1e13) || 1, p, st };
  return TAG.test(l.datum) ? { wo: 'tag', datum: l.datum, teil: +platz[3], p, st } : null;
}
function reinige(r) {
  const o = { weiter: zahl(r.weiter, 180) || 0, gold: {}, tage: {}, teile: {}, gesehen: {}, lauf: {}, truhen: {}, frei: {}, zahl: { paare: 0, spiele: 0, arten: {} } };
  for (const [k, v] of eintraege(r.gold)) if (/^\d{1,3}$/.test(k) && +k < o.weiter && v) o.gold[+k] = 1;
  for (const [k, v] of eintraege(r.tage)) if (TAG.test(k) && (v === 1 || v === 2)) o.tage[k] = v;
  for (const [k, v] of eintraege(r.teile)) if (TAG.test(k) && Array.isArray(v) && v.length === 3) o.teile[k] = v.map(x => zahl(x, 2) || 0);
  for (const [k, v] of eintraege(r.gesehen)) if (v && (R.ARTEN[k] || k === 'lehre')) o.gesehen[k] = 1;
  for (const [k, v] of eintraege(r.truhen)) if (/^\d{1,2}$/.test(k) && v && (+k + 1) * R.ETAPPEN <= o.weiter) o.truhen[+k] = 1;
  for (const k of ['ton', 'hell', 'klang', 'leben']) if (typeof r[k] === 'boolean') o[k] = r[k];
  if (['klassik', 'zeichen', 'bilder'].includes(r.satz)) o.satz = r.satz; const m = MUSTER.indexOf(r.muster); o.muster = m >= 0 && o.truhen[m] ? r.muster : '';
  o.favoriten = Array.isArray(r.favoriten) ? [...new Set(r.favoriten.filter(x => FIGUREN.has(x)))] : [];
  const f = istObjekt(r.frei) ? r.frei : {}; if (['klein', 'mittel', 'gross'].includes(f.groesse)) o.frei.groesse = f.groesse; if (R.ARTEN[f.art]) o.frei.art = f.art; if (zahl(f.stufe, 2) !== null) o.frei.stufe = zahl(f.stufe, 2); o.frei.figur = FIGUREN.has(f.figur) ? f.figur : '';
  if (TAG.test(r.seit)) o.seit = r.seit; const z = istObjekt(r.zahl) ? r.zahl : null; if (z) { o.zahl.paare = zahl(z.paare, 1e8) || 0; o.zahl.spiele = zahl(z.spiele, 1e7) || 0; for (const [k, v] of eintraege(z.arten)) if (R.ARTEN[k] && zahl(v, 1e7)) o.zahl.arten[k] = zahl(v, 1e7); } else delete o.zahl;
  for (const k of ['reise', 'frei', 'tag0', 'tag1', 'tag2']) { const l = istObjekt(r.lauf) && r.lauf[k] && lauf(r.lauf[k], k); if (l && (k !== 'reise' || l.nr <= o.weiter)) o.lauf[k] = l; }
  return o;
}
const verpacke = (S, version, wann = new Date()) => JSON.stringify({ kennung: KENNUNG, version, gesichert: wann.toISOString(), stand: S });
/* Gibt { stand, gesichert } zurück oder null, wenn die Datei keine Sicherung dieses Spiels ist */
function entpacke(text) { try { const d = JSON.parse(text); if (!istObjekt(d) || d.kennung !== KENNUNG || !istObjekt(d.stand)) return null; const wann = new Date(d.gesichert); return { stand: reinige(d.stand), gesichert: isNaN(wann) ? null : wann }; } catch (e) { return null; } }
/* Bis 0.4.0 wurden Spiele nicht gezählt. Was sicher feststeht, wird aus der Reise nachgetragen: ganz abgeräumte Etappen. Bei Andenken und Serien bleibt etwas liegen, diese zählen nur als Spiel. */
function nachtragen(S) { const z = { paare: 0, spiele: 0, arten: {} }; for (let n = 0; n < S.weiter; n++) { const p = R.etappe(n), k = R.zuZweit(p.art); z.spiele++; z.arten[p.art] = (z.arten[p.art] || 0) + 1; if (p.art !== 'souvenir' && p.art !== 'serie') z.paare += R.figur(p.figur, k).length / k; } for (const t in S.teile) z.spiele += S.teile[t].filter(Boolean).length; return z; }
/* Längste Folge von Tagen mit mindestens einer geschafften Aufgabe */
function laengsteFolge(tage) { let best = 0, n = 0, vor = 0; for (const t of Object.keys(tage).sort()) { const [j, m, d] = t.split('-').map(Number), nr = Math.round(Date.UTC(j, m - 1, d) / 864e5); n = nr === vor + 1 ? n + 1 : 1; vor = nr; if (n > best) best = n; } return best; }
const Stand = { MUSTER, reinige, verpacke, entpacke, nachtragen, laengsteFolge };
if (typeof module !== 'undefined') module.exports = Stand; else welt.Stand = Stand;
})(this);
