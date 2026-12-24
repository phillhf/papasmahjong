// Berechnet jede Klangkulisse ohne Lautsprecher und misst sie: Lautstärke, Spitzen, Knackser. node tests/toene.js [Ordner für WAV-Dateien]
const assert = require('assert'), fs = require('fs'), aus = process.argv[2];
require('./browser.js')(async ({ cdp, js, datei, T, fehler }) => {
  await cdp('Page.navigate', { url: datei }); await T(1200); const D = 24;
  const namen = await js(`return [...GAERTEN.map((g,i)=>['Garten '+g.name,g.klang]),...Object.entries(ZEITKLANG),['frei',FREIKLANG]]`);
  for (const [n, liste] of namen) {
    const m = await js(`const c=new OfflineAudioContext(1,${D}*32000,32000),k=Klang.kulisse(c,c.destination,${JSON.stringify(liste)});k.plane(${D - 1});const b=(await c.startRendering()).getChannelData(0);let s=0,p=0,sprung=0;const fenster=[];for(let i=0;i<b.length;i++){s+=b[i]*b[i];p=Math.max(p,Math.abs(b[i]));if(i)sprung=Math.max(sprung,Math.abs(b[i]-b[i-1]));if((i+1)%32000===0){fenster.push(s);s=0}}const r=fenster.map(x=>Math.sqrt(x/32000));
      let wav='';${aus ? `const q=new Int16Array(b.length);for(let i=0;i<b.length;i++)q[i]=Math.max(-1,Math.min(1,b[i]))*32767;const u=new Uint8Array(q.buffer);for(let i=0;i<u.length;i+=8192)wav+=String.fromCharCode(...u.subarray(i,i+8192));wav=btoa(wav);` : ''}return{rms:Math.sqrt(r.reduce((a,x)=>a+x*x,0)/r.length),min:Math.min(...r),max:Math.max(...r),p,sprung,wav}`);
    if (aus) { fs.mkdirSync(aus, { recursive: true }); const d = Buffer.from(m.wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(32000, 24); h.writeUInt32LE(64000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${aus}/${n}.wav`, Buffer.concat([h, d])); }
    const db = x => (20 * Math.log10(x)).toFixed(0) + ' dB'; console.log(n.padEnd(24), liste.join(', ').padEnd(28), 'mittel', db(m.rms), 'leiseste/lauteste Sekunde', db(m.min), db(m.max), 'Spitze', m.p.toFixed(2), 'Sprung', m.sprung.toFixed(3));
    assert.ok(m.rms > .009 && m.rms < .07, n + ': zu leise oder zu laut'); assert.ok(m.p < .5, n + ': übersteuert'); assert.ok(m.sprung < .2, n + ': knackst');
  }
  if (fehler.length) throw new Error(fehler[0]); console.log('Klänge in Ordnung');
});
