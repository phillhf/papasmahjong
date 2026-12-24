// Spielt mit echten Fingertipps: erster Start, jede Spielart bis zum Sieg, Neuladen, Zurück-Taste.
// node tests/durchspielen.js startet alle Teile in je einem Browser (höchstens vier gleichzeitig), mit Namen nur einen Teil.
const assert = require('assert'), TEILE = ['anfang', 'tag', 'groessen', 'verdeckt,souvenir', 'merken,schloss', 'nebel,drilling', 'zehn,serie', 'blitz,neues'], teil = process.argv[2];
if (!teil) {
  const { spawn } = require('child_process'), offen = TEILE.slice(); let schlecht = 0;
  const eins = () => { const n = offen.shift(); if (!n) return; const t0 = Date.now(); return new Promise(r => { const p = spawn(process.execPath, [__filename, n], { env: { FRIST: 80000, ...process.env } }); let aus = ''; p.stdout.on('data', d => aus += d); p.stderr.on('data', d => aus += d); p.on('close', c => { if (c) schlecht = 1; console.log(`${c ? 'FEHLER' : 'gut'} ${n} (${Math.round((Date.now() - t0) / 1000)} s)\n${aus.trim()}`); r(eins()); }); }); };
  Promise.all([eins(), eins(), eins(), eins()]).then(() => process.exit(schlecht));
} else
require('./browser.js')(async ({ cdp, js, finger, datei, T, fehler }) => {
  const punkt = q => js(`const x=document.querySelector(${JSON.stringify(q)});if(!x)return null;x.scrollIntoView({block:'nearest'});const r=x.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}`);
  const tipp = async (q, w = 60) => { const p = typeof q === 'string' ? await punkt(q) : q; assert.ok(p, 'Nicht gefunden: ' + q); await finger('touchStart', p); await finger('touchEnd'); await T(w); };
  const stein = async i => tipp(`.stein[data-i="${i}"]`, 25), laden = async () => { await cdp('Page.navigate', { url: datei }); for (let i = 0; i < 100; i++) { await T(100); if (await js(`return document.readyState==='complete'&&typeof SPEICHER==='string'&&!!document.querySelector('.start')`)) break; } await T(300); };
  const zuEnde = async () => { for (let n = 0; n < 200; n++) {
    const z = await js(`const st=spiel.st;if(R.gewonnen(st))return null;const p=R.tipp(st,25);return p||'fest'`); if (!z) break;
    if (z === 'fest') { await T(650); await tipp('[data-tu=mischjetzt]', 100); continue; }
    const vor = await js('return spiel.st.zuege.length'); for (const i of z) await stein(i); if (await js(`return merk()`)) await T(400);
    assert.equal(await js('return spiel.st.zuege.length'), vor + 1, 'Zug kam nicht an: ' + z); } await T(900); console.log('Brett fertig nach', Math.round(performance.now() / 1000), 's'); };
  await cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 870, deviceScaleFactor: 1, mobile: true }); await laden();
  if (teil === 'anfang') {
  await tipp('[data-tu=reise]', 500);
  // Karte: alle 180 Punkte da, nur der erste offen, liegt sichtbar im Bild, Punkte überlappen auf dem kleinsten Handy nicht
  assert.deepEqual(await js(`const l=[...document.querySelectorAll('.punkt')];return[l.length,l.filter(x=>!x.disabled).length]`), [180, 1]);
  assert.ok(await js(`const q=document.querySelector('.punkt.dran').getBoundingClientRect();return q.top>70&&q.bottom<innerHeight`), 'Aktueller Punkt nicht im Bild');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 1, mobile: true }); await T(200);
  assert.deepEqual(await js(`const eng=[];for(const g of document.querySelectorAll('.garten')){const l=[...g.querySelectorAll('.punkt')].map(x=>[parseFloat(x.style.left)*3.6,parseFloat(x.style.top)*6.12]);l.forEach((a,i)=>{if(a[0]<30||a[0]>330)eng.push(['rand',i]);l.slice(i+1).forEach((b,k)=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<53)eng.push([i,i+k+1,Math.round(d)])})})}return eng`), []);
  // Kein Schild verdeckt einen Punkt, auch nicht den großen aktuellen
  assert.deepEqual(await js(`const zu=[],P=[...document.querySelectorAll('.punkt')].map(x=>[x.dataset.tu,x.getBoundingClientRect()]);for(const s of document.querySelectorAll('.schild')){const q=s.getBoundingClientRect();for(const [n,p] of P){const x=p.x+p.width/2,y=p.y+p.height/2,r=30,dx=Math.max(q.left-x,0,x-q.right),dy=Math.max(q.top-y,0,y-q.bottom);if(Math.hypot(dx,dy)<r)zu.push([s.textContent,n,Math.round(Math.hypot(dx,dy))])}}return zu`), []);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 870, deviceScaleFactor: 1, mobile: true }); await T(200); await tipp('.punkt.dran', 900);
  assert.equal(await js(`return document.querySelectorAll('.tippt').length`), 2, 'Einführung zeigt kein Paar');
  const gl = await js(`return [...document.querySelectorAll('.tippt')].map(x=>+x.dataset.i)`); await stein(gl[0]); await stein(gl[1]); await T(200); assert.equal(await js('return spiel.st.zuege.length'), 1);
  // Ein blockierter Stein erklärt, warum er nicht geht
  const zu = await js(`return spiel.st.s.findIndex((t,i)=>!t.weg&&R.sperre(spiel.st,i)?.art==='seite')`); if (zu >= 0) { await stein(zu); assert.match(await js(`return e('hinweis').textContent`), /Links und rechts/); }
  await laden(); await tipp('[data-tu=reise]', 500); await tipp('.punkt.dran', 800); assert.equal(await js('return spiel.st.zuege.length'), 1, 'Spielstand weg nach Neuladen');
  await tipp('[data-tu=undo]'); assert.equal(await js('return spiel.st.zuege.length'), 0); await tipp('[data-tu=tipp]', 200); assert.equal(await js(`return document.querySelectorAll('.tippt').length`), 2);
  await zuEnde(); assert.equal(await js('return S.weiter'), 1); assert.match(await js(`return e('fenster').textContent`), /Geschafft/); await tipp('#fenster .haupt', 2600); assert.deepEqual(await js(`return [ansicht,e('licht').hidden,document.querySelector('.punkt.dran').textContent,document.querySelectorAll('.punkt.gut,.punkt.gold').length]`), ['reise', true, '2', 1]); await tipp('.punkt.dran', 600); assert.equal(await js('return spiel.nr'), 1); await js('return zurueckTaste()'); assert.equal(await js('return ansicht'), 'reise');
  // Über das Tor in den nächsten Garten
  await js(`S.weiter=15;wandere(14)`); await T(4200); assert.equal(await js(`const q=document.querySelector('.punkt.dran').getBoundingClientRect();return e('licht').hidden&&q.top>70&&q.bottom<innerHeight`), true);
  await js(`return zurueckTaste()`); assert.equal(await js('return ansicht'), 'start'); assert.equal(await js('return zurueckTaste()'), false);
  }
  if (teil === 'tag') { await tipp('[data-tu^="tag:"]', 400); assert.equal(await js(`return document.querySelectorAll('.aufgabe').length`), 3); await tipp('[data-tu="teil:0"]', 500); if (!await js(`return e('fenster').hidden`)) await tipp('#fenster .haupt', 600); await zuEnde(); assert.equal(await js('return Object.keys(S.tage).length'), 1); assert.match(await js(`return e('fenster').textContent`), /erster Tag/); assert.deepEqual(await js('return Object.values(S.teile)[0].map(x=>x>0)'), [true, false, false]);
    // Zweite Aufgabe anfangen, verlassen, neu laden: der Stand bleibt je Aufgabe erhalten
    await tipp('#fenster .haupt', 600); if (!await js(`return e('fenster').hidden`)) await tipp('#fenster .haupt', 300); assert.equal(await js('return spiel.teil'), 1); if (await js('return !merk()')) { for (const i of await js('return R.tipp(spiel.st)')) await stein(i); assert.equal(await js('return spiel.st.zuege.length'), 1); }
    await js('return zurueckTaste()'); assert.equal(await js('return ansicht'), 'tag'); await laden(); assert.match(await js(`return document.querySelector('[data-tu^="tag:"]').textContent`), /1 von 3/); await tipp('[data-tu^="tag:"]', 300); await tipp('[data-tu="teil:1"]', 600); if (await js('return !merk()')) assert.equal(await js('return spiel.st.zuege.length'), 1); }
  if (teil.includes('neues')) {
    // Alter Spielstand aus 0.2.0 wird übernommen
    await js(`localStorage.setItem(SPEICHER,JSON.stringify({weiter:70,gold:{3:1},tage:{'2026-12-20':2,'2026-12-21':1},satz:'zeichen',gesehen:{anfang:1,klassik:1,lehre:1},frei:{groesse:'gross',art:'klassik'},lauf:{tag:{wo:'tag',datum:'2026-12-22',st:R.neu(R.tag(2026,11,22))}}}))`); await laden();
    assert.deepEqual(await js(`return [S.weiter,S.gold[3],S.teile['2026-12-20'],S.teile['2026-12-21'],S.frei.stufe,S.frei.groesse,S.lauf.tag1.teil,!S.lauf.tag]`), [70, 1, [0, 2, 0], [0, 1, 0], 1, 'gross', 1, true]);
    // Figur aussuchen, Favorit merken, Schwierigkeit wählen
    await tipp('[data-tu=frei]', 200); await tipp('[data-tu="fs:2"]', 100); await tipp('[data-tu=figuren]', 300); await tipp('[data-tu="favorit:Herz"]', 150); await tipp('[data-tu="figur:Pagode"]', 300); assert.equal(await js('return ansicht'), 'frei'); await tipp('[data-tu=freilos]', 700); assert.deepEqual(await js('return [spiel.st.figur,spiel.p.stufe,S.favoriten[0]]'), ['Pagode', 2, 'Herz']);
    // Von vorn beginnen behält Figur und Schwierigkeit, auch wenn die Auswahl inzwischen anders ist
    await js(`S.frei.figur='Herz';S.frei.stufe=0`); await tipp('[data-tu=regel]', 200); await tipp('[data-tu=nochmal]', 700); assert.deepEqual(await js('return [spiel.st.figur,spiel.p.stufe]'), ['Pagode', 2]);
    // Ein erloschener Blitz beendet nichts, Zurück zündet ihn wieder an
    await js(`S.gesehen.blitz=1;spiel={wo:'frei',nr:1,st:R.neu({figur:'Turm',art:'blitz',sorten:8,start:3,stufe:2})};zeige('spiel');const st=spiel.st;let m;while(!R.erloschen(st)&&(m=R.moeglich(st)).length){m.sort((p,q)=>p.filter(k=>st.s[k].blitz).length-q.filter(k=>st.s[k].blitz).length);raeume(m[0])}`); await T(100); assert.ok(await js('return R.erloschen(spiel.st)>0'), 'Blitz erlischt nicht'); assert.match(await js(`return e('hinweis').textContent`), /erloschen/); assert.ok(await js(`return !!document.querySelector('.stein em.aus')`)); await T(600); if (await js(`return e('fenster').hidden`)) await tipp('[data-tu=undo]'); else await tipp('[data-tu=undozu]'); assert.equal(await js('return R.erloschen(spiel.st)'), 0);
  }
  for (const art of teil.split(',').filter(a => !['anfang', 'tag', 'groessen', 'neues'].includes(a))) {
    await js(`S.frei={groesse:'klein',art:'${art}'};zeige('frei')`); await tipp('[data-tu=freilos]', 700); if (!await js(`return e('fenster').hidden`)) await tipp('#fenster .haupt', 200);
    await zuEnde(); assert.match(await js(`return e('fenster').textContent`), /Geschafft/, art); await tipp('#fenster [data-tu=start]', 200); console.log(art, 'gewonnen'); }
  // Jeder freie Stein muss in jeder Etappe auf verschiedenen Geräten gut zu treffen sein
  if (teil === 'groessen') for (const [B, H, min] of [[360, 640, 38], [412, 870, 48], [800, 1280, 80], [1280, 800, 56], [740, 340, 24]]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width: B, height: H, deviceScaleFactor: 1, mobile: true }); await T(200);
    const r = await js(`let k=999,wo='',verdeckt=[];S.weiter=180;for(const f of Object.values(R.FIGUREN).flatMap(Object.keys)){spiel={wo:'frei',nr:1,st:R.neu({figur:f,art:'klassik',sorten:9,start:5})};zeige('spiel');e('brett').classList.remove('auf');const w=el[0].offsetWidth;if(w<k){k=w;wo=f}for(const i of R.freie(spiel.st)){const q=el[i].getBoundingClientRect(),t=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);if(!t||t.closest('.stein')!==el[i])verdeckt.push(f+i)}}return{k,wo,verdeckt,quer:document.documentElement.scrollWidth}`);
    console.log(B + 'x' + H, 'kleinster Stein', r.k, r.wo); assert.deepEqual(r.verdeckt, []); assert.ok(r.k >= min, 'Steine zu klein'); assert.ok(r.quer <= B);
  }
  if (fehler.length) throw new Error(fehler.slice(0, 3).join('\n')); 
});
