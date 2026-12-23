// Spielt mit echten Fingertipps: erster Start, jede Spielart bis zum Sieg, Neuladen, Zurück-Taste.
// node tests/durchspielen.js startet alle Teile in je einem Browser (höchstens drei gleichzeitig), mit Namen nur einen Teil.
const assert = require('assert'), TEILE = ['anfang', 'tag', 'groessen', 'verdeckt,souvenir', 'merken,schloss', 'nebel,drilling', 'zehn'], teil = process.argv[2];
if (!teil) {
  const { spawn } = require('child_process'), offen = TEILE.slice(); let schlecht = 0;
  const eins = () => { const n = offen.shift(); if (!n) return; const t0 = Date.now(); return new Promise(r => { const p = spawn(process.execPath, [__filename, n], { env: { FRIST: 80000, ...process.env } }); let aus = ''; p.stdout.on('data', d => aus += d); p.stderr.on('data', d => aus += d); p.on('close', c => { if (c) schlecht = 1; console.log(`${c ? 'FEHLER' : 'gut'} ${n} (${Math.round((Date.now() - t0) / 1000)} s)\n${aus.trim()}`); r(eins()); }); }); };
  Promise.all([eins(), eins(), eins()]).then(() => process.exit(schlecht));
} else
require('./browser.js')(async ({ cdp, js, finger, datei, T, fehler }) => {
  const punkt = q => js(`const x=document.querySelector(${JSON.stringify(q)});if(!x)return null;x.scrollIntoView({block:'nearest'});const r=x.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}`);
  const tipp = async (q, w = 60) => { const p = typeof q === 'string' ? await punkt(q) : q; assert.ok(p, 'Nicht gefunden: ' + q); await finger('touchStart', p); await finger('touchEnd'); await T(w); };
  const stein = async i => tipp(`.stein[data-i="${i}"]`, 25), laden = async () => { await cdp('Page.navigate', { url: datei }); await T(900); };
  const zuEnde = async () => { for (let n = 0; n < 200; n++) {
    const z = await js(`const st=spiel.st;if(R.gewonnen(st))return null;const p=R.tipp(st,25);return p||'fest'`); if (!z) break;
    if (z === 'fest') { await T(650); await tipp('[data-tu=mischjetzt]', 100); continue; }
    const vor = await js('return spiel.st.zuege.length'); for (const i of z) await stein(i); if (await js(`return merk()`)) await T(400);
    assert.equal(await js('return spiel.st.zuege.length'), vor + 1, 'Zug kam nicht an: ' + z); } await T(900); console.log('Brett fertig nach', Math.round(performance.now() / 1000), 's'); };
  await cdp('Emulation.setDeviceMetricsOverride', { width: 412, height: 870, deviceScaleFactor: 1, mobile: true }); await laden();
  if (teil === 'anfang') {
  await tipp('[data-tu=weiter]', 200); assert.match(await js(`return e('fenster').textContent`), /Koffer/); await tipp('#fenster .haupt', 900);
  assert.equal(await js(`return document.querySelectorAll('.tippt').length`), 2, 'Einführung zeigt kein Paar');
  const gl = await js(`return [...document.querySelectorAll('.tippt')].map(x=>+x.dataset.i)`); await stein(gl[0]); await stein(gl[1]); await T(200); assert.equal(await js('return spiel.st.zuege.length'), 1);
  // Ein blockierter Stein erklärt, warum er nicht geht
  const zu = await js(`return spiel.st.s.findIndex((t,i)=>!t.weg&&R.sperre(spiel.st,i)?.art==='seite')`); if (zu >= 0) { await stein(zu); assert.match(await js(`return e('hinweis').textContent`), /Links und rechts/); }
  await laden(); await tipp('[data-tu=weiter]', 800); assert.equal(await js('return spiel.st.zuege.length'), 1, 'Spielstand weg nach Neuladen');
  await tipp('[data-tu=undo]'); assert.equal(await js('return spiel.st.zuege.length'), 0); await tipp('[data-tu=tipp]', 200); assert.equal(await js(`return document.querySelectorAll('.tippt').length`), 2);
  await zuEnde(); assert.equal(await js('return S.weiter'), 1); assert.match(await js(`return e('fenster').textContent`), /Geschafft/); await tipp('#fenster .haupt', 500); assert.equal(await js('return spiel.nr'), 1);
  await js(`return zurueckTaste()`); assert.equal(await js('return ansicht'), 'start'); assert.equal(await js('return zurueckTaste()'), false);
  }
  if (teil === 'tag') { await tipp('[data-tu^="tag:"]', 400); if (!await js(`return e('fenster').hidden`)) await tipp('#fenster .haupt', 600); await zuEnde(); assert.equal(await js('return Object.keys(S.tage).length'), 1); assert.match(await js(`return e('fenster').textContent`), /erster Tag/); }
  for (const art of teil.split(',').filter(a => !['anfang', 'tag', 'groessen'].includes(a))) {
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
