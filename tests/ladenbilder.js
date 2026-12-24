// Bilder für den Play Store: node tests/ladenbilder.js. Alles kommt aus dem laufenden Spiel, das Symbol aus der Zeichnung der App.
const fs = require('fs'), path = require('path'), aus = path.resolve(__dirname, '../store'), res = path.resolve(__dirname, '../app/src/main/res');
require('./browser.js')(async ({ cdp, js, datei, T, fehler }) => {
  const foto = async n => { const b = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(aus, n), Buffer.from(b.result.data, 'base64')); };
  const mass = (width, height, deviceScaleFactor, mobile) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile });
  await mass(432, 768, 2.5, true); await cdp('Page.navigate', { url: datei }); await T(1200);
  await js(`Klang.an=false;for(const a in ARTEN)S.gesehen[a]=1;S.gesehen.anfang=S.gesehen.lehre=1;S.weiter=36;for(let i=0;i<36;i++)if(i%4)S.gold[i]=1;S.truhen={0:1,1:1};S.zahl=Stand.nachtragen(S);zeige('reise')`); await T(2500); await foto('telefon/1-reise.png');
  const brett = async (n, wo, zuege) => { await js(`${wo};for(let i=0;i<${zuege};i++){const t=R.tipp(spiel.st);if(t)raeume(t)}`); await T(1600); await js(`e('fenster').hidden=true`); await T(200); await foto(n); };
  await brett('telefon/2-klassisch.png', `starte('reise',64)`, 4);
  await js(`tagDatum='2026-12-25';zeige('tag')`); await T(500); await foto('telefon/3-tag.png');
  await brett('telefon/4-kirschbluete.png', `S.muster='kirsche';schalte();starte('reise',33)`, 3);
  await js(`S.muster='';schalte();S.weiter=140;zeige('reise')`); await T(2500); await foto('telefon/5-laternen.png');
  await js(`S.weiter=36;S.truhen={0:1,1:1,2:1,3:1,4:1,6:1};zeige('optionen');const r=document.querySelector('.rollen');r.scrollTop=[...r.querySelectorAll('h2')].find(h=>h.textContent==='Farbe der Steine').offsetTop-r.offsetTop-10`); await T(500); await foto('telefon/6-steine.png');
  await js(`zeige('frei')`); await T(500); await foto('telefon/7-frei.png');
  // Vorstellungsgrafik: Landschaft, Name und ein paar Steine
  await mass(1024, 500, 1, false); await js(`document.body.innerHTML='<div style="position:fixed;inset:0;overflow:hidden;background:url(orte/kyoto.jpg) 50% 58%/cover"><div style="position:absolute;inset:0;background:linear-gradient(90deg,#0b151ce0,#0b151c70 55%,#0b151c00)"></div><div style="position:absolute;left:64px;top:120px;font:600 84px/1 var(--titel);color:#f6ecd2;text-shadow:0 4px 18px #000">Papas<br>Mahjong</div><div class="proben" style="position:absolute;left:58px;top:330px;transform-origin:0 0;transform:scale(1.25)">'+['b4','b20','b36'].map(b=>probe('',false,b)).join('')+'</div></div>'`); await T(900); await foto('feature-1024x500.png');
  // Symbol: Vektorzeichnung der App als SVG, Ausschnitt wie beim Handy-Symbol (72 von 108 Einheiten)
  let nr = 0, defs = ''; const wert = (t, n) => (new RegExp('android:' + n + '="([^"]*)"').exec(t) || [])[1];
  const pfade = fs.readFileSync(path.join(res, 'drawable/icon_stein.xml'), 'utf8').match(/<path[\s\S]*?(?:<\/path>|" \/>(?!<\/aapt))/g).map(t => { let f = wert(t.split('<gradient')[0], 'fillColor') || 'none';
    if (t.includes('<gradient')) { f = `url(#g${++nr})`; defs += `<linearGradient id="g${nr}" gradientUnits="userSpaceOnUse" x1="${wert(t, 'startX')}" y1="${wert(t, 'startY')}" x2="${wert(t, 'endX')}" y2="${wert(t, 'endY')}"><stop stop-color="${wert(t, 'startColor')}"/><stop offset=".5" stop-color="${wert(t, 'centerColor')}"/><stop offset="1" stop-color="${wert(t, 'endColor')}"/></linearGradient>`; }
    return `<path d="${wert(t, 'pathData')}" fill="${f}" stroke="${wert(t, 'strokeColor') || 'none'}" stroke-width="${wert(t, 'strokeWidth') || 0}" stroke-linejoin="round" stroke-linecap="round"/>`; });
  await mass(512, 512, 1, false); await js(`document.body.innerHTML=${JSON.stringify(`<svg style="position:fixed;inset:0;width:512px;height:512px" viewBox="18 18 72 72"><defs>${defs}</defs>${pfade.join('')}</svg>`)}`); await T(300); await foto('icon-512.png');
  if (fehler.length) throw new Error(fehler[0]); console.log('Bilder in Ordnung');
});
