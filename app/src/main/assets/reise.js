/* Die Reise: ein Weg durch zwölf Zen-Gärten. karte = Bild von oben (karte/), bild = Landschaft beim Spielen (orte/),
   klang = Klangkulisse (ton.js), leben = Bewegung auf der Karte (leben.js), stein = Steinfarbe in der Truhe am Ende des Gartens (steine/) */
const BLUETEN = ['#f7b4cb', '#fbd3e0', '#f08fb2'], LAUB = ['#d2491f', '#e8862c', '#f0b040', '#b8321c'], HALME = ['#a9c25a', '#d8d27a', '#7fa53c'];
const GAERTEN = [
  ['Steingarten', 'steingarten', 'z-stein', ['wind', 'schale', 'voegel'], { fall: { art: 'bluete', zahl: 9, farben: BLUETEN }, falter: 1 }, 'kiesel', 'Kieselgrau'],
  ['Moosgarten', 'moosgarten', 'z-moos', ['bach', 'tropfen', 'voegel'], { falter: 3, gluh: 5 }, 'moos', 'Moosgrün'],
  ['Koiteich', 'koiteich', 'z-koi', ['bach', 'tropfen', 'spiel'], { koi: 11, wasser: 'karte/koiteich-wasser.webp' }, 'koralle', 'Koi-Orange'],
  ['Bambushain', 'bambushain', 'z-bambus', ['laub', 'bambus', 'voegel'], { fall: { art: 'bambus', zahl: 10, farben: HALME }, falter: 1 }, 'bambus', 'Bambus'],
  ['Kirschgarten', 'kirschgarten', 'kyoto', ['wind', 'spiel', 'voegel'], { fall: { art: 'bluete', zahl: 26, farben: BLUETEN }, falter: 1 }, 'kirsche', 'Kirschblüte'],
  ['Teegarten', 'teegarten', 'z-tee', ['wind', 'bambus', 'voegel'], { falter: 4, licht: .22 }, 'tee', 'Teeholz'],
  ['Ahorngarten', 'ahornpfad', 'z-ahorn', ['laub', 'schale'], { fall: { art: 'laub', zahl: 18, farben: LAUB } }, 'ahorn', 'Ahornrot'],
  ['Reisterrassen', 'reisterrassen', 'z-reis', ['bach', 'frosch', 'grillen'], { falter: 4 }, 'reis', 'Reisgold'],
  ['Lotussee', 'lotussee', 'lotus', ['see', 'schale', 'frosch'], { koi: 7, wasser: 'karte/lotussee-wasser.webp', falter: 1 }, 'lotus', 'Lotusviolett'],
  ['Laternengarten', 'laternengarten', 'z-laternen', ['grillen', 'spiel', 'wind'], { licht: .5, gluh: 16 }, 'lack', 'Schwarz und Rot'],
  ['Schneegarten', 'schneegarten', 'z-schnee', ['wind', 'spiel'], { fall: { art: 'schnee', zahl: 60, farben: ['#ffffff'], gross: .9 } }, 'eis', 'Eisblau'],
  ['Mondgarten', 'mondgarten', 'z-mond', ['grillen', 'eule', 'schale', 'wind'], { licht: .4, gluh: 12 }, 'mond', 'Mondblau'],
].map(([name, karte, bild, klang, leben, stein, steinName]) => ({ name, karte, bild, klang, leben, stein, steinName }));
// Klang zu den Jahreszeiten der Tagesaufgaben und zum freien Spiel
const ZEITKLANG = { weihnacht: ['feuer', 'knistern', 'glocke'], neujahr: ['wind', 'spiel'], ostern: ['laub', 'voegel'], winter: ['wind', 'spiel'], fruehling: ['bach', 'voegel'], sommer: ['see', 'voegel'], herbst: ['laub', 'schale'] }, FREIKLANG = ['bach', 'schale'];
