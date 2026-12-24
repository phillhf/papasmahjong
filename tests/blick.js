// Bilder zum Ansehen: node tests/blick.js <Zielordner>
const fs = require('fs'), path = require('path'), aus = process.argv[2];
require('./browser.js')(async ({ cdp, js, datei, T, fehler }) => {
  fs.mkdirSync(aus, { recursive: true });
  const foto = async n => { const b = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(aus, n + '.jpg'), Buffer.from(b.result.data, 'base64')); };
  await cdp('Page.navigate', { url: datei }); await T(1200); await foto('start');
  await js(`S.gesehen={anfang:1,klassik:1,verdeckt:1,souvenir:1,merken:1,schloss:1,nebel:1,drilling:1,zehn:1,blitz:1,serie:1,lehre:1};S.weiter=52;for(let i=0;i<52;i++)if(i%3)S.gold[i]=1;S.seit='2026-11-02';const h=new Date();for(let d=1;d<h.getDate();d++)if(d%4){const t=tagName(new Date(h.getFullYear(),h.getMonth(),d));S.tage[t]=1+d%2;S.teile[t]=[1+d%2,d%3,d%2]}S.teile[tagName(h)]=[2,1,0];S.favoriten=['Herz','Pagode'];tagDatum=tagName(h);zeige('reise')`); await T(500); await foto('reise');
  for (const s of ['kalender', 'optionen', 'frei', 'tag', 'figuren']) { await js(`zeige('${s}')`); await T(300); await foto(s); }
  for (const [n, f] of [['klassik', 'Große Schildkröte'], ['verdeckt', 'Herz'], ['souvenir', 'Pagode'], ['merken', 'Raute'], ['schloss', 'Burg'], ['nebel', 'Schmetterling'], ['drilling', 'Haus'], ['zehn', 'Segelboot'], ['blitz', 'Haus'], ['serie', 'Kleine Schildkröte']]) {
    await js(`const p={art:'${n}',figur:'${f}',sorten:12,start:${n.length * 7 + 3}};const st=R.neu(p);spiel={wo:'frei',nr:1,st};S.satz='${n === 'nebel' ? 'bilder' : n === 'schloss' ? 'zeichen' : 'klassik'}';zeige('spiel');if(['blitz','serie'].includes('${n}'))for(let i=0;i<5;i++)raeume(R.tipp(st))`); await T(n === 'serie' ? 350 : 1000); await foto('art-' + n); }
  await js(`S.satz='klassik';S.weiter=14;starte('reise',14);spiel.st.s.forEach(t=>t.weg=1);sieg()`); await T(600); await foto('sieg'); await js(`postkarte(0)`); await T(500); await foto('postkarte');
  await js(`document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(4,1fr);height:100vh">'+[...Array(12).keys()].map(i=>'<div style="overflow:hidden">'+Bilder.ort(i)+'</div>').join('')+'</div>'`); await T(500); await foto('orte');
  await js(`document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;background:#fff">'+[...Array(42).keys()].map(i=>'<i class="muster" style=\\'width:54px;height:70px;--b:'+Bilder.stein('b'+i,'klassik')+'\\'></i>').join('')+[...Array(42).keys()].map(i=>'<i class="muster" style=\\'width:54px;height:50px;--b:'+Bilder.stein('b'+i,'zeichen')+'\\'></i>').join('')+'</div>'`); await T(500); await foto('steine');
  if (fehler.length) throw new Error(fehler.slice(0, 3).join('\n')); console.log('Bilder in Ordnung');
});
