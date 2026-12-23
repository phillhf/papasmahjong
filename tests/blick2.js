// Tablet und Querformat ansehen: node tests/blick2.js <Zielordner>
const fs = require('fs'), aus = process.argv[2];
require('./browser.js')(async ({ cdp, js, datei, T, fehler }) => {
  fs.mkdirSync(aus, { recursive: true }); await cdp('Page.navigate', { url: datei }); await T(900);
  for (const [n, B, H] of [['tablet', 800, 1280], ['quer', 1280, 800], ['handyquer', 800, 360], ['klein', 360, 640]]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width: B, height: H, deviceScaleFactor: 1, mobile: true });
    for (const a of ['start', 'spiel']) { await js(a === 'start' ? `S.weiter=80;zeige('start')` : `S.gesehen.klassik=S.gesehen.lehre=1;spiel={wo:'reise',nr:80,st:R.neu({figur:'Pagode',art:'klassik',sorten:14,start:5})};zeige('spiel');tippeStein(R.freie(spiel.st)[0])`); await T(900); fs.writeFileSync(`${aus}/${n}-${a}.jpg`, Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 85 })).result.data, 'base64')); }
  }
  if (fehler.length) throw new Error(fehler[0]);
});
