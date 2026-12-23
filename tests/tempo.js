// Misst, wie lange das Neuzeichnen eines großen Bretts dauert (nur zum Vergleichen zweier Fassungen): node tests/tempo.js
require('./browser.js')(async ({ cdp, js, datei, T }) => {
  await cdp('Page.navigate', { url: datei }); await T(900);
  console.log(await js(`S.gesehen.klassik=S.gesehen.lehre=1;spiel={wo:'frei',nr:1,st:R.neu({figur:'Große Schildkröte',art:'klassik',sorten:20,start:5})};zeige('spiel');await T(1500);const l=[];for(let n=0;n<14;n++){const t=performance.now();const f=R.freie(spiel.st);tippeStein(f[n%f.length]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));l.push(performance.now()-t);await T(200)}l.sort((a,b)=>a-b);return 'Bild nach Antippen: Mitte '+Math.round(l[7])+' ms, längstes '+Math.round(l[13])+' ms'`));
});
