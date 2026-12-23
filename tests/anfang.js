// Bilder vom allerersten Start, wie ihn ein neuer Spieler sieht: node tests/anfang.js <Zielordner>
const fs = require('fs'), aus = process.argv[2];
require('./browser.js')(async ({ cdp, js, datei, T }) => {
  fs.mkdirSync(aus, { recursive: true }); const foto = async n => fs.writeFileSync(`${aus}/${n}.jpg`, Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64'));
  await cdp('Page.navigate', { url: datei }); await T(900); await js(`document.querySelector('[data-tu=weiter]').click()`); await T(400); await foto('1'); await js(`document.querySelector('#fenster .haupt').click()`); await T(1200); await foto('2');
  await js(`for(let i=0;i<3;i++){const p=R.tipp(spiel.st);p.forEach(tippeStein)}`); await T(900); await foto('3'); await js(`R.Test=1;starte('reise',0);S.weiter=5;starte('reise',5)`); await T(900); await foto('4');
});
