"""Prüft die App in einem laufenden Android-Emulator (siehe .github/workflows/emulator.yml)."""
import json, os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

PAKET = 'io.github.phillhf.steinreise'
APK = 'app/build/outputs/apk/release/app-release.apk'
AUS = 'emulator-out'
os.makedirs(AUS, exist_ok=True)

def adb(*a, roh=False):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=90)
    return r.stdout if roh else (r.stdout + r.stderr).decode('utf-8', 'replace')

def foto(name):
    open(f'{AUS}/{name}.png', 'wb').write(adb('exec-out', 'screencap', '-p', roh=True))

def knoten():
    adb('shell', 'rm', '-f', '/sdcard/ui.xml'); adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    try: baum = ET.fromstring(adb('exec-out', 'cat', '/sdcard/ui.xml', roh=True))
    except ET.ParseError: return []
    liste = []
    for n in baum.iter('node'):
        x0, y0, x1, y1 = map(int, re.findall(r'-?\d+', n.get('bounds')))
        text = (n.get('text') or n.get('content-desc') or '').strip()
        if text and x1 > x0 and y1 > y0: liste.append((text, (x0 + x1) // 2, (y0 + y1) // 2))
    return liste

def suche(muster, frist=40, wischen=False):
    """Wartet auf einen Text und liefert seine Mitte. Mit wischen wird dabei nach unten geblättert."""
    ende = time.time() + frist; zuletzt = []
    while time.time() < ende:
        zuletzt = knoten()
        for text, x, y in zuletzt:
            if re.search(muster, text) and (not wischen or y < 2150): return x, y
        if wischen: adb('shell', 'input', 'swipe', '540', '1700', '540', '900', '400')
        time.sleep(.6)
    foto('fehlt'); log = adb('logcat', '-d', '-b', 'all'); open(f'{AUS}/logcat.txt', 'w', encoding='utf-8').write(log)
    print('\n'.join(z for z in log.splitlines() if re.search(r'am_(kill|proc_died|crash|anr|low_memory|finish_activity)|Force stopping|has died|Fatal signal|render.*(gone|crash)|lowmemorykiller', z, re.I) and (PAKET in z or 'webview' in z.lower() or 'memory' in z))[-5000:])
    sys.exit(f'FEHLER: „{muster}“ nicht gefunden. Zu sehen: {[t for t, _, _ in zuletzt][:40]}')

def tipp(muster, **k):
    x, y = suche(muster, **k); adb('shell', 'input', 'tap', str(x), str(y)); time.sleep(1.2)

def start():
    adb('shell', 'am', 'start', '-W', '-n', f'{PAKET}/.MainActivity'); suche('Papas Mahjong')

def zu_einstellungen(knopf):
    start(); tipp('^Einstellungen$'); tipp(knopf, wischen=True, frist=60)

print(adb('install', '-r', APK)); adb('logcat', '-c')
print([z.strip() for z in adb('shell', 'dumpsys', 'webviewupdate').splitlines() if 'Current WebView' in z])
start(); foto('1-start')

# Speichern über die Dateiauswahl von Android
zu_einstellungen('^Speichern$'); foto('2-speichern'); tipp('(?i)^(save|speichern)$'); suche('Dein Spielstand ist gespeichert', frist=20); foto('3-gespeichert')
datei = [z for z in adb('shell', 'ls', '/sdcard/Download').split() if z.startswith('Papas-Mahjong-')][0]
d = json.loads(adb('exec-out', 'cat', f'/sdcard/Download/{datei}', roh=True)); assert d['kennung'] == 'papas-mahjong' and d['stand']['weiter'] == 0, d
print('Gespeichert:', datei)

# Fortschritt in die Datei schreiben, App-Daten löschen und zurückholen. Beim zweiten Mal beendet Android die App während der Auswahl.
for lauf, (etappe, beenden) in enumerate([(20, False), (47, True)]):
    d['stand']['weiter'] = etappe; open('stand.json', 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False)); adb('push', 'stand.json', f'/sdcard/Download/{datei}')
    adb('shell', 'settings', 'put', 'global', 'always_finish_activities', '1' if beenden else '0'); adb('shell', 'am', 'force-stop', PAKET); adb('shell', 'pm', 'clear', PAKET)
    zu_einstellungen('^Zurückholen$'); foto(f'4-auswahl-{lauf}'); tipp('^' + re.escape(datei[:20])); suche('Spielstand zurückholen'); foto(f'5-frage-{lauf}'); tipp('Ja, zurückholen'); suche('Weiterreisen'); suche(f'Etappe {etappe + 1}\\b'); foto(f'6-zurueck-{lauf}'); print('Zurückgeholt: Etappe', etappe + 1, '(App zwischendurch beendet)' if beenden else '')
adb('shell', 'settings', 'put', 'global', 'always_finish_activities', '0')

# Karte zeigen, in den Hintergrund und zurück, Neustart behält den Stand
adb('shell', 'am', 'force-stop', PAKET); start(); suche('Etappe 48\\b'); tipp('Etappe 48\\b'); suche('Etappe 48 von 180', frist=60); time.sleep(8); foto('7-karte')
adb('shell', 'input', 'keyevent', 'HOME'); time.sleep(2); adb('shell', 'am', 'start', '-n', f'{PAKET}/.MainActivity'); time.sleep(2); foto('8-wieder-da')
assert adb('shell', 'pidof', PAKET).strip(), 'App läuft nicht mehr'
log = adb('logcat', '-d'); open(f'{AUS}/logcat.txt', 'w', encoding='utf-8').write(log)
# Nur Abstürze der App selbst zählen, das Prüfwerkzeug uiautomator stürzt beim Beenden gelegentlich ab
schlimm = [z for z in log.splitlines() if re.search(r'AndroidRuntime: Process: ' + re.escape(PAKET), z) or (f'ANR in {PAKET}' in z) or ('chromium' in z and 'Uncaught' in z)]
assert not schlimm, schlimm
print('Emulator in Ordnung')
