"""Berechnet die zwölf Landschaften (1200 x 1600): Himmel mit Licht, Bergketten im Dunst, Wahrzeichen, Wasserspiegelung, Vordergrund.
python werkzeuge/landschaft/malen.py <Ordner mit Wahrzeichen> [Ort ...]"""
import sys, os, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw, ImageFilter
B, H = 1200, 1600
X, Y = np.meshgrid(np.arange(B, dtype=np.float32), np.arange(H, dtype=np.float32))
f = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
weich = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def blur(a, r):
    a = a.astype(np.float32); q = max(1, int(r // 4)) # große Radien verkleinert rechnen
    if q == 1: return gaussian_filter(a, (r, r, 0) if a.ndim == 3 else r)
    eins = lambda c: np.asarray(Image.fromarray(gaussian_filter(np.asarray(Image.fromarray(c).resize((B // q, H // q), Image.BOX)), r / q)).resize((B, H), Image.BICUBIC))
    return np.stack([eins(np.ascontiguousarray(a[..., i])) for i in range(3)], 2) if a.ndim == 3 else eins(a)
def rausch(rng, zx, zy, okt=5, rau=.5):
    s = np.zeros((H, B), np.float32); a = 1; g = 0
    for _ in range(okt):
        n = rng.random((max(2, int(zy)) + 3, max(2, int(zx)) + 3)).astype(np.float32)
        s += a * np.asarray(Image.fromarray(n).resize((B, H), Image.BICUBIC)); g += a; a *= rau; zx *= 2; zy *= 2
        if zx > B / 2 or zy > H: break
    return s / g
def linie(rng, z, okt=7, rau=.5):
    s = np.zeros(B, np.float32); a = 1; g = 0
    for _ in range(okt):
        n = rng.random(int(z) + 3); s += a * np.interp(np.linspace(0, z, B) + rng.random(), np.arange(len(n)), n); g += a; a *= rau; z *= 2
    return s / g * 2 - 1
def legen(b, farbe, m): return b + (farbe - b) * m[..., None]

def berge(b, rng, y0, hoch, farbe, dunst, d, licht, schnee=0, z=3, spitz=0, form=None, wald=0):
    """Eine Kette: Grat aus Rauschen, seitlich beleuchtet, nach unten in Dunst"""
    g = linie(rng, z, 8, .52); g = (1 - np.abs(g) * 2.2) if spitz else g
    if form is not None: g = form + g * .22
    grat = y0 - hoch * (g * .5 + .5)
    if wald: # Baumspitzen auf dem Grat
        x = np.arange(B); sp = np.zeros(B, np.float32)
        for _ in range(int(B / wald * 2.6)):
            c, h = rng.integers(-20, B + 20), wald * rng.uniform(1, 2.6); sp = np.maximum(sp, h * np.clip(1 - np.abs(x - c) / (h * .3), 0, 1) ** .8 * (1 - .25 * ((np.abs(x - c) * .35 + c).astype(int) % 2)))
        grat = grat - sp
    m = np.clip(Y - grat[None] + .5, 0, 1); t = np.clip((Y - grat[None]) / (hoch * 1.15 + 60), 0, 1)
    n = rausch(rng, 9, 22, 6, .58) + .35 * rausch(rng, 40, 40, 4); n = blur(n, 1.2)
    # Falten laufen schräg talwärts
    hang = np.gradient(n, axis=1) * 60 * licht + np.gradient(np.broadcast_to(blur(np.broadcast_to(grat[None], (H, B)).astype(np.float32).copy(), 6), (H, B)), axis=1) * .35 * licht
    hell = np.clip(.62 + hang * (0.35 if wald else .9), .18, 1.5)
    c = farbe * hell[..., None]
    if schnee: s = weich(.5, .62, 1 - t * 1.5 + (n - .7) * 1.1 * schnee) ; c = legen(c, np.array([.86, .9, .98], np.float32) * np.clip(.62 + hang * .8, .35, 1.12)[..., None], s * .95)
    c = legen(c, dunst, np.clip(d + (1 - d) * weich(.35, 1.05, t) * .85, 0, 1))
    return legen(b, c, m)

def wolken(b, rng, hell, dunkel, menge, oben=0, unten=900, streifen=3.4):
    n = rausch(rng, 3, 3 * streifen, 7, .55); v = np.pad(n, ((14, 0), (22, 0)), 'edge')[:H, :B]; m = weich(.62 - menge, .82 - menge * .6, n) * weich(oben, oben + 150, Y) * weich(unten, unten - 350, Y)
    return legen(b, dunkel + (hell - dunkel) * weich(-.03, .07, n - v)[..., None], blur(m, 2) * .62)

def ort(name, ordner):
    p = ORTE[name]; rng = np.random.default_rng(zlib.crc32(name.encode())); F = {k: f(v) for k, v in p['farben'].items()}; hz = p['horizont']; sx, sy, sr = p['sonne']; licht = 1 if sx > 600 else -1
    t = np.clip(Y / hz, 0, 1)[..., None]; b = np.where(t < .55, F['oben'] + (F['mitte'] - F['oben']) * weich(0, .55, t), F['mitte'] + (F['unten'] - F['mitte']) * weich(.55, 1, t)).astype(np.float32)
    if p.get('sterne'):
        s = np.zeros((H, B), np.float32); k = 900; s[rng.integers(0, int(hz * .8), k), rng.integers(0, B, k)] = rng.random(k) ** 5 * 1.5 + .12; s = s + blur(s, 1.3) * 5 + blur(np.where(s > .8, s, 0), 5) * 26
        b += s[..., None] * np.array([.9, .95, 1], np.float32) * (1 - weich(.35, .85, t)) * p['sterne']
        if p.get('band'): u = (X * .5 + Y - 620) / 190; b += (np.exp(-u * u) * (rausch(rng, 6, 8, 6) ** 2) * .42)[..., None] * np.array([.55, .7, 1], np.float32)
    ab = np.hypot(X - sx, Y - sy)
    b = b + (np.exp(-ab / 420) * .42 + np.exp(-ab / 130) * .35)[..., None] * F['sonne']
    b = wolken(b, rng, np.minimum(F['sonne'] * 1.02, 1.1), F['mitte'] * .8 + .08, p.get('wolken', .1), unten=hz)
    b = legen(b, np.minimum(F['sonne'] * 1.15 + .06, 1.2), np.clip(sr - ab + .5, 0, 1) * p.get('scheibe', .96)); b += (np.exp(-np.clip(ab - sr, 0, None) / 40) * .38)[..., None] * F['sonne']
    for k in p['ketten']: b = berge(b, rng, licht=licht, dunst=F['dunst'], farbe=f(k['f']), **{a: w for a, w in k.items() if a != 'f'})
    # Wahrzeichen: Material mit Umgebungslicht einfärben, Kante zur Sonne aufhellen, Fenster leuchten lassen
    w = np.zeros((H, B, 4), np.float32); w[:, 200:1000] = np.asarray(Image.open(f'{ordner}/{p.get("bild", name)}.png').convert('RGBA').resize((800, 1600)), np.float32) / 255
    a = w[..., 3]; c = w[..., :3]; lampe = blur(((c[..., 0] > .8) & (c[..., 1] < .3) & (c[..., 2] > .8) & (a > .5)).astype(np.float32), .7)
    c = np.where((np.abs(c[..., 0] - c[..., 2]) < .16)[..., None] & (c[..., 1] < c[..., 0] - .35)[..., None], c[..., :1] * .3, c)
    korn = rausch(rng, 160, 200, 3)[..., None]; tag = p.get('tag', .5); c = c * (F['umgebung'] * (.55 + tag * .75)) * (.8 + .4 * korn) + F['sonne'] * c * tag * .45
    rand = np.clip(a - np.roll(a, (3, -3 * licht), (0, 1)), 0, 1); c = c + blur(rand, 1.1)[..., None] * F['sonne'] * .55
    fern = p.get('fern', .12); c = legen(c, F['dunst'], fern + .5 * weich(p['fuss'] - 170, p['fuss'], Y) * p.get('nebel', .5)); 
    b = legen(b, c, a); warm = np.array([1, .74, .36], np.float32); b = legen(b, warm * 1.15, np.clip(lampe, 0, 1)); b += (blur(lampe, 9) * 1.1 + blur(lampe, 34) * 1.5)[..., None] * warm * p.get('lampen', .6)
    if name == 'nordsee':
        for r_ in (1, -1): dx, dy = (X - 492) * r_, Y - 596 + (X - 492) * r_ * .16; b += (np.exp(-(dy / (6 + np.clip(dx, 0, None) * .09)) ** 2) * weich(0, 30, dx) * np.exp(-np.clip(dx, 0, None) / 420) * .42)[..., None] * warm
    if p.get('wald'): b = berge(b, rng, p['fuss'] + 60, 60, f(p['wald']), F['dunst'], .06, licht, z=4, wald=p.get('waldhoehe', 26))
    if 'wasser' in p: # Spiegelung mit Wellen, nach vorn größer
        y0 = p['wasser']; tief = np.clip(Y - y0, 0, None); wel = rausch(rng, 7, 150, 5, .6) - .5; quer = rausch(rng, 5, 90, 4) - .5
        qy = np.clip(y0 - tief * .92 + wel * (10 + tief * .22), 0, y0 - 1).astype(int); qx = np.clip(X + quer * (6 + tief * .12), 0, B - 1).astype(int); s = b[qy, qx]; s = blur(s, 1.6)
        s = legen(s * .8, F['wasser'], .24 + .5 * weich(0, 620, tief)); gl = np.exp(-((X - sx) / (50 + tief * .42)) ** 2) * weich(.05, .2, wel + quer * .3) * np.exp(-tief / 480); s += gl[..., None] * F['sonne'] * .85
        s += (weich(.13, .25, wel) * .05)[..., None] * F['unten']; b = legen(b, s, np.clip(Y - y0, 0, 1)); b += (np.exp(-(tief + np.where(Y < y0, 60, 0)) / 16) * .10)[..., None] * F['dunst']
    n = rausch(rng, 3, 14, 5) # Dunstschleier über Tal und Wasser
    b = legen(b, F['dunst'], np.clip(np.exp(-((Y - p['fuss'] - 10) / 85) ** 2) * weich(.32, .7, n) * p.get('nebel', .5), 0, 1))
    if p.get('boden'): b = berge(b, rng, 1500, 190, f(p['boden']), F['dunst'], 0, licht, z=2); b = berge(b, rng, 1640, 170, f(p['boden']) * .5, F['dunst'] * .3, 0, licht, z=3, wald=p.get('gras', 0))
    for fn in p.get('vorn', []): b = fn(b, rng, F, licht)
    # Licht, Randabdunklung, Korn
    hell = blur(np.clip(b - .72, 0, None), 26); b = b + hell * .75; b = b / (1 + np.clip(b - .8, 0, None) * .6)
    v = 1 - .5 * weich(.45, 1.15, np.hypot((X - 600) / 900, (Y - 740) / 1000)); b = b * v[..., None]; g = b.mean(2, keepdims=True); b = g + (b - g) * 1.08
    b = np.clip(b, 0, 1) ** 1.04 + (rng.random((H, B, 1), np.float32) - .5) * .012
    Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).save(f'app/src/main/assets/orte/{name}.jpg', quality=84, optimize=True, progressive=True); return name

def maske(zeichne, r=1.):
    im = Image.new('L', (B, H)); zeichne(ImageDraw.Draw(im)); return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def zweig(farbe, blueten=None, seite=1, dicht=1., oben=0):
    """Unscharfer Ast mit Blättern oder Blüten, rahmt das Bild von oben"""
    def fn(b, rng, F, licht):
        spitzen = []
        def ast(d, x, y, w, l, q):
            for _ in range(int(l)):
                nx, ny = x + np.cos(w) * 9, y + np.sin(w) * 9; d.line([x, y, nx, ny], fill=255, width=max(1, int(q))); x, y = nx, ny; w += rng.normal(0, .07) + .004; q *= .985
                if q < 9: spitzen.append((x, y))
                if rng.random() < .1 and q > 2: ast(d, x, y, w + rng.choice([-1, 1]) * rng.uniform(.4, .9), l * .5, q * .62)
        x0 = B + 10 if seite > 0 else -10; m = maske(lambda d: [ast(d, x0, oben + 60 + i * 130, np.pi - .12 - i * .1 if seite > 0 else .12 + i * .1, 46 - i * 12, 17 - i * 4) for i in range(2)], 1.6)
        b = legen(b, f('#1c1418') * .8 + F['dunst'] * .06, m)
        for lage, (r0, hell) in enumerate([(3.2, .55), (2, .85), (1.4, 1.12)]):
            def male(d):
                for x, y in spitzen:
                    for _ in range(int(3 * dicht)):
                        px, py, r = x + rng.normal(0, 20), y + rng.normal(0, 16), rng.uniform(5, 11) if blueten else rng.uniform(6, 13)
                        if blueten: d.ellipse([px - r, py - r * .85, px + r, py + r * .85], fill=int(rng.uniform(140, 255)))
                        else: w = rng.uniform(.2, 2.6); dx, dy = np.cos(w) * r * 1.7, np.sin(w) * r * 1.7; d.polygon([(px - dx, py - dy), (px - dy * .35, py + dx * .35), (px + dx, py + dy), (px + dy * .35, py - dx * .35)], fill=int(rng.uniform(150, 255)))
            b = legen(b, f(farbe) * hell + F['sonne'] * .1 * lage, maske(male, r0) * .9)
        return b
    return fn
def treiben(farbe, n=70, gross=5.):
    def fn(b, rng, F, licht):
        for r0, k, s in [(1, n, 1), (5, n // 5, 2.6)]:
            b = legen(b, f(farbe), maske(lambda d: [(lambda x, y, r: d.ellipse([x - r, y - r * .6, x + r, y + r * .6], fill=int(rng.uniform(110, 230))))(rng.uniform(0, B), rng.uniform(250, H), rng.uniform(.5, 1.2) * gross * s) for _ in range(k)], r0) * .75)
        return b
    return fn
def funken(b, rng, F, licht):
    m = np.zeros((H, B), np.float32); m[rng.integers(900, 1560, 60), rng.integers(0, B, 60)] = rng.random(60) + .3; return b + (blur(m, 2.2) * 16 + blur(m, 9) * 90)[..., None] * np.array([1, .8, .4], np.float32) * .5
def seerosen(b, rng, F, licht):
    pos = sorted([(rng.uniform(40, B - 40), rng.uniform(1130, 1580)) for _ in range(34)], key=lambda q: q[1])
    for g, fa in ((0, '#16382f'), (1, '#4f8a63')): b = legen(b, f(fa) * (.8 + .3 * g) + F['sonne'] * .08 * g, maske(lambda d: [(lambda r: d.pieslice([x - r, y - r * .3 + (1 - g) * r * .06, x + r, y + r * .3 + (1 - g) * r * .06], 20 * (i % 9) + 18, 20 * (i % 9) + 342, fill=235))((y - 960) * .13) for i, (x, y) in enumerate(pos)], 1.4))
    for i, (x, y) in enumerate(pos):
        if i % 4: continue
        s = (y - 960) * .06
        for lage, fa in ((0, '#b8567c'), (1, '#f0a9c0'), (2, '#ffe3ea')): b = legen(b, f(fa), maske(lambda d: [d.polygon([(x, y - s * .1), (x + np.sin(w - .22) * s * .8, y - np.cos(w - .22) * s * .75), (x + np.sin(w) * s * 1.3, y - np.cos(w) * s * 1.25), (x + np.sin(w + .22) * s * .8, y - np.cos(w + .22) * s * .75)], fill=245) for w in np.linspace(-1.25 + lage * .3, 1.25 - lage * .3, 5 - lage)], .9))
    return b
def gondel(b, rng, F, licht):
    P = lambda l: [(x * 2 + 200, y * 2 + 60) for x, y in l]; k = [(92, 588), (98, 582), (108, 606), (130, 622), (200, 634), (268, 624), (300, 598), (306, 566), (314, 562), (312, 600), (290, 636), (206, 650), (120, 640)]
    m = maske(lambda d: (d.polygon(P(k), fill=255), d.line(P([(262, 536), (222, 672)]), fill=255, width=6), d.polygon(P([(250, 628), (252, 572), (258, 562), (268, 562), (274, 574), (274, 628)]), fill=255), d.ellipse([*P([(256, 546)])[0], *P([(269, 560)])[0]], fill=255), d.rectangle([*P([(250, 544)])[0], *P([(275, 549)])[0]], fill=255)), 1.1)
    b = legen(b, b * .35, np.roll(m, 70, 0)[::1] * .5 * (Y > 1330)); rand = np.clip(m - np.roll(m, (3, -3 * licht), (0, 1)), 0, 1); return legen(b, f('#12131c'), m) + rand[..., None] * F['sonne'] * .6
def pfahl(b, rng, F, licht):
    for x, y, h in ((330, 1180, 210), (372, 1200, 180), (905, 1190, 230)):
        b = legen(b, (f('#d8cbb4') * F['umgebung'])[None, None] * np.where((((Y - y + X * .3) // 26) % 2)[..., None] > 0, 1., .22), maske(lambda d: d.rounded_rectangle([x, y - h, x + 13, y], 5, fill=255), 1))
    return b
def feuerwerk(b, rng, F, licht):
    m = np.zeros((H, B, 3), np.float32)
    for x, y, r, c in ((300, 330, 210, '#ffcf6a'), (830, 250, 240, '#ff7a6a'), (600, 560, 150, '#8fc4ff'), (1010, 560, 130, '#b8f08a'), (120, 600, 110, '#f0a0e0')):
        n = 46; z = maske(lambda d: [d.line([(x + np.cos(w) * r * q, y + np.sin(w) * r * q + r * .16 * q * q) for q in np.linspace(.16, l, 14)], fill=int(rng.uniform(120, 255)), width=3) for w, l in zip(np.linspace(0, 6.283, n) + rng.normal(0, .05, n), rng.uniform(.7, 1.05, n))], 1); k = maske(lambda d: [d.ellipse([x + np.cos(w) * r * l - 4, y + np.sin(w) * r * l + r * .16 * l * l - 4, x + np.cos(w) * r * l + 4, y + np.sin(w) * r * l + r * .16 * l * l + 4], fill=255) for w, l in zip(rng.uniform(0, 6.283, n), rng.uniform(.4, 1.08, n))], 1.2)
        g = z * .75 + k; m += (g + blur(g, 10) * 1.6 + blur(g, 40) * 1.4)[..., None] * f(c)
    y0 = 1040; spiegel = np.zeros_like(m); q = np.clip(y0 - (Y[y0:] - y0) * 1.75, 0, H - 1).astype(int); qx = np.clip(X[y0:] + (rausch(rng, 5, 120, 4)[y0:] - .5) * 130, 0, B - 1).astype(int); spiegel[y0:] = m[q, qx] * .42; return b + m * 1.1 * (Y < y0)[..., None] + spiegel
sichel = (np.abs(np.linspace(-1, 1, B)))
gipfel = lambda c, w: 1.5 * np.clip(1 - np.abs(np.arange(B) - c) / w, 0, 1) ** 1.15 - .8
K = lambda y0, hoch, fa, d, **k: dict(y0=y0, hoch=hoch, f=fa, d=d, **k)
ORTE = {
 'nordsee': dict(farben=dict(oben='#142b4a', mitte='#4f6f8c', unten='#f0b27a', sonne='#ffc07a', dunst='#b99a8c', umgebung='#a9a5b5', wasser='#16344a'), horizont=1112, sonne=(800, 1030, 40), wolken=.16, ketten=[], fuss=1112, wasser=1112, tag=.55, nebel=.3, lampen=.8, fern=.02, boden='#4a5232', gras=16, vorn=[]),
 'rhein': dict(farben=dict(oben='#2b3f68', mitte='#8d84a4', unten='#ffc58a', sonne='#ffce8c', dunst='#c9a596', umgebung='#c0b0ac', wasser='#22404c'), horizont=960, sonne=(520, 800, 46), wolken=.14, ketten=[K(930, 190, '#5b5f7c', .5, z=3), K(980, 190, '#4a5a4c', .3, z=2), K(1040, 130, '#38492f', .1, z=2, wald=12)], fuss=1040, wasser=1040, tag=.6, nebel=.45, boden=None, vorn=[zweig('#6f7d2e', seite=-1)]),
 'alpen': dict(farben=dict(oben='#0f2247', mitte='#3f639a', unten='#f3c3ad', sonne='#ffd0a8', dunst='#a7b4cf', umgebung='#a9b4d0', wasser='#1c3a58'), horizont=1000, sonne=(1010, 560, 26), sterne=.5, wolken=.06, ketten=[K(1010, 380, '#6b7a9e', .45, schnee=1, z=3), K(1060, 640, '#54607c', .1, schnee=1.1, z=6, form=gipfel(560, 560)), K(1120, 210, '#2c4442', .22, z=3, wald=22), K(1180, 140, '#1c3230', .05, z=3, wald=34)], fuss=1130, tag=.4, lampen=.9, nebel=.4, boden='#5a6f78', gras=60, vorn=[treiben('#ffffff', 90, 3.2)]),
 'venedig': dict(farben=dict(oben='#2a2a57', mitte='#a8637c', unten='#ffc07c', sonne='#ffbe78', dunst='#d69a86', umgebung='#c49a98', wasser='#2b3a5c'), horizont=1016, sonne=(740, 900, 54), wolken=.18, ketten=[K(1020, 70, '#6b5468', .55, z=8)], fuss=1020, wasser=1022, tag=.5, nebel=.35, vorn=[pfahl, gondel]),
 'griechenland': dict(farben=dict(oben='#1b3a78', mitte='#7a86b8', unten='#ffc2a0', sonne='#ffc894', dunst='#c8a8b4', umgebung='#cdbcc6', wasser='#173f6e'), horizont=960, sonne=(390, 880, 44), wolken=.1, ketten=[K(966, 110, '#5e6488', .55, z=3)], fuss=1100, wasser=1090, tag=.65, nebel=.15, lampen=.55, fern=.03, vorn=[zweig('#c23a78', blueten=1, seite=1)]),
 'istanbul': dict(farben=dict(oben='#141c44', mitte='#5c4a86', unten='#f79a6c', sonne='#ffad74', dunst='#b0788c', umgebung='#a08aa8', wasser='#1b2850'), horizont=1020, sonne=(830, 880, 48), sterne=.6, wolken=.16, ketten=[K(1024, 90, '#4a3f64', .45, z=5)], fuss=1024, wasser=1026, tag=.35, lampen=.8, nebel=.35, vorn=[]),
 'kappadokien': dict(farben=dict(oben='#33457c', mitte='#c98c94', unten='#ffd29a', sonne='#ffcf94', dunst='#e0ac92', umgebung='#d8b0a4', wasser='#5a4a50'), horizont=1040, sonne=(420, 930, 46), wolken=.12, ketten=[K(1030, 150, '#a07480', .5, z=3), K(1090, 130, '#a5775c', .25, z=4)], fuss=1130, tag=.6, nebel=.55, lampen=.5, boden='#8a5f42', gras=8, vorn=[]),
 'samarkand': dict(farben=dict(oben='#0d1c46', mitte='#2f4f8a', unten='#e8a878', sonne='#ffc890', dunst='#a88c94', umgebung='#a8a4c0', wasser='#1c3a5c'), horizont=1040, sonne=(330, 420, 34), sterne=1, wolken=.04, ketten=[K(1060, 100, '#4c4a68', .4, z=3)], fuss=1080, wasser=1082, tag=.5, lampen=.75, nebel=.25, vorn=[]),
 'jaipur': dict(farben=dict(oben='#4a2f66', mitte='#c4607a', unten='#ffc088', sonne='#ffc080', dunst='#dc9484', umgebung='#d4a0a0', wasser='#5a3450'), horizont=1040, sonne=(700, 690, 76), wolken=.14, ketten=[K(1050, 170, '#7c4a68', .45, z=3)], fuss=1080, wasser=1082, tag=.5, lampen=.7, nebel=.3, vorn=[zweig('#c96a1e', blueten=1, seite=-1, dicht=.9)]),
 'himalaya': dict(farben=dict(oben='#070f2c', mitte='#1f3a6e', unten='#8ea6cc', sonne='#dfe8ff', dunst='#8398c0', umgebung='#8c9cc8', wasser='#14284c'), horizont=1000, sonne=(860, 330, 40), sterne=1.2, band=1, wolken=.0, ketten=[K(1010, 430, '#5c6c94', .42, schnee=1, z=3), K(1070, 620, '#465374', .12, schnee=1.1, z=6, form=gipfel(760, 520)), K(1140, 160, '#26364a', .15, z=3)], fuss=1130, tag=.3, lampen=1, nebel=.55, boden='#2f3d44', gras=40, vorn=[]),
 'lotus': dict(farben=dict(oben='#1f4a50', mitte='#6fa39a', unten='#ffe2b0', sonne='#ffe0a4', dunst='#b8c8b0', umgebung='#b8c0a8', wasser='#1c4a48'), horizont=1010, sonne=(420, 720, 48), wolken=.08, ketten=[K(1020, 520, '#5c8480', .55, z=7), K(1020, 420, '#40685f', .32, z=9), K(1040, 120, '#294a3a', .12, z=4, wald=20)], fuss=1030, wasser=1028, tag=.5, lampen=.6, nebel=.6, vorn=[seerosen, zweig('#5c7a34', seite=1)]),
 'kyoto': dict(farben=dict(oben='#2e3568', mitte='#a07aa8', unten='#ffc9b4', sonne='#ffd0b0', dunst='#d8acb8', umgebung='#ccb0bc', wasser='#3a4a70'), horizont=1040, sonne=(380, 640, 44), wolken=.1, ketten=[K(1060, 560, '#5f6896', .3, schnee=1, z=4, form=1.25 * np.clip(1 - np.abs(np.arange(B) - 620) / 620, 0, .86) - .55), K(1080, 110, '#4a4a68', .3, z=3, wald=14)], fuss=1090, wasser=1092, tag=.6, nebel=.4, lampen=.3, fern=0, vorn=[zweig('#f0a4bc', blueten=1, seite=1, dicht=1.5), treiben('#ffc4d4', 80, 5)]),
 # Hintergründe der zwölf Zen-Gärten der Reise (Kirschgarten = kyoto, Lotussee = lotus)
 'z-stein': dict(bild='steine', farben=dict(oben='#5a6f94', mitte='#c7b3b4', unten='#ffe0b4', sonne='#ffe2b0', dunst='#e0ccbc', umgebung='#cfc4bc', wasser='#5a7484'), horizont=1030, sonne=(760, 760, 52), wolken=.1, ketten=[K(1036, 260, '#7f86a0', .6, z=3), K(1050, 130, '#6a7686', .4, z=4)], fuss=1100, wasser=1108, tag=.62, nebel=.4, vorn=[zweig('#f0a4bc', blueten=1, seite=-1, dicht=1.3)]),
 'z-moos': dict(bild='laterne', farben=dict(oben='#33564e', mitte='#8fae88', unten='#f0ecbc', sonne='#f8f0b8', dunst='#bccba4', umgebung='#aebc98', wasser='#2c5a4c'), horizont=1020, sonne=(420, 640, 44), wolken=.06, ketten=[K(1030, 440, '#6d8f7c', .6, z=4, wald=16), K(1060, 260, '#476a46', .35, z=3, wald=26)], fuss=1130, wasser=1136, tag=.5, lampen=.9, nebel=.7, vorn=[zweig('#6c8c36', seite=1)]),
 'z-koi': dict(bild='bruecke', farben=dict(oben='#1f5470', mitte='#7fb4b8', unten='#ffe6bc', sonne='#ffe4b0', dunst='#bcd0c4', umgebung='#c0c8bc', wasser='#145c68'), horizont=1040, sonne=(800, 700, 46), wolken=.12, ketten=[K(1050, 300, '#5f8c94', .55, z=3), K(1090, 170, '#3d6a4c', .25, z=4, wald=24)], fuss=1120, wasser=1124, tag=.6, nebel=.4, vorn=[seerosen, zweig('#7c9a3c', seite=-1)]),
 'z-bambus': dict(bild='bambus', farben=dict(oben='#3c5a2c', mitte='#a4b860', unten='#fff2b8', sonne='#fff0b0', dunst='#ccd68c', umgebung='#c4cc94', wasser='#3f6a3c'), horizont=1060, sonne=(600, 700, 60), wolken=0, ketten=[K(1070, 420, '#7f9c50', .62, z=5, wald=40), K(1100, 240, '#56783a', .38, z=5, wald=52)], fuss=1130, wasser=1140, tag=.7, nebel=.7, fern=.04, vorn=[zweig('#7fa53c', seite=1, dicht=1.2)]),
 'z-tee': dict(bild='teehaus', farben=dict(oben='#4a6a9a', mitte='#d0b4a0', unten='#ffdca0', sonne='#ffd894', dunst='#d8c49c', umgebung='#ccbca0', wasser='#4a6a5c'), horizont=1020, sonne=(360, 780, 50), wolken=.14, ketten=[K(1030, 330, '#7a8c8c', .55, z=3), K(1080, 220, '#5c8240', .28, z=3, wald=10)], fuss=1130, wasser=1134, tag=.55, lampen=.6, nebel=.5, vorn=[zweig('#7f9a38', seite=1)]),
 'z-ahorn': dict(bild='lotus', farben=dict(oben='#4a3a5c', mitte='#c87c5c', unten='#ffd08c', sonne='#ffc878', dunst='#dca880', umgebung='#d4b094', wasser='#5a3c3c'), horizont=1010, sonne=(820, 780, 54), wolken=.14, ketten=[K(1020, 440, '#8c6470', .55, z=4), K(1040, 220, '#a8502c', .25, z=4, wald=26)], fuss=1030, wasser=1028, tag=.55, lampen=.6, nebel=.45, vorn=[zweig('#d8481c', seite=-1, dicht=1.3), treiben('#e8702c', 50, 6)]),
 'z-reis': dict(bild='teehaus', farben=dict(oben='#2c6a94', mitte='#a4c8c4', unten='#fff0bc', sonne='#ffecac', dunst='#cddcac', umgebung='#ccd0a8', wasser='#4c8c84'), horizont=1020, sonne=(840, 560, 44), wolken=.18, ketten=[K(1030, 480, '#6c98a0', .6, z=3), K(1060, 300, '#5c9448', .35, z=2, wald=8), K(1100, 170, '#7cac3c', .15, z=3, wald=8)], fuss=1130, wasser=1136, tag=.65, lampen=.35, nebel=.55, vorn=[]),
 'z-laternen': dict(bild='laterne', farben=dict(oben='#0f1838', mitte='#3c3c70', unten='#c87c74', sonne='#ffb880', dunst='#7c6488', umgebung='#8c84a8', wasser='#182448'), horizont=1040, sonne=(860, 980, 30), sterne=.9, wolken=.1, ketten=[K(1050, 260, '#3c3c64', .45, z=4), K(1090, 170, '#262c48', .2, z=4, wald=30)], fuss=1130, wasser=1136, tag=.25, lampen=1.5, nebel=.4, vorn=[funken, zweig('#e08cb0', blueten=1, seite=-1)]),
 'z-schnee': dict(bild='kyoto', farben=dict(oben='#4c6890', mitte='#a8bcd4', unten='#f8dcd4', sonne='#ffe4d4', dunst='#ccd6e4', umgebung='#c4ccdc', wasser='#5c80a0'), horizont=1040, sonne=(860, 760, 40), wolken=.08, ketten=[K(1050, 520, '#7c90b4', .45, schnee=1.1, z=4, form=gipfel(560, 560)), K(1080, 150, '#5c7088', .3, schnee=.8, z=4, wald=24)], fuss=1090, wasser=1092, tag=.6, nebel=.45, lampen=.3, fern=0, vorn=[zweig('#eef4fb', blueten=1, seite=1, dicht=1.2), treiben('#ffffff', 130, 4)]),
 'z-mond': dict(bild='steine', farben=dict(oben='#050b24', mitte='#1c2c5c', unten='#6c7cac', sonne='#e4ecff', dunst='#6c7cac', umgebung='#8c98c4', wasser='#101c40'), horizont=1040, sonne=(600, 380, 74), sterne=1.2, band=1, wolken=.05, ketten=[K(1046, 260, '#34406c', .5, z=3), K(1070, 130, '#202c50', .25, z=4, wald=14)], fuss=1104, wasser=1110, tag=.35, nebel=.4, vorn=[]),
 # Jahreszeiten für die Tagesaufgaben (Frühling = kyoto, Herbst = z-ahorn, Winter = z-schnee)
 'j-weihnacht': dict(bild='christbaum', farben=dict(oben='#0a1636', mitte='#2c4478', unten='#b48aa0', sonne='#ffe0c0', dunst='#8c9cc4', umgebung='#a0acd0', wasser='#24406c'), horizont=1040, sonne=(930, 300, 34), sterne=1.1, wolken=.03, ketten=[K(1050, 380, '#5c709c', .42, schnee=1.1, z=4), K(1100, 190, '#30465c', .2, schnee=.9, z=4, wald=34)], fuss=1130, wasser=1134, tag=.42, lampen=1.2, nebel=.2, fern=.02, vorn=[zweig('#eef4fb', blueten=1, seite=-1), treiben('#ffffff', 170, 4.2)]),
 'j-neujahr': dict(bild='rhein', farben=dict(oben='#060b22', mitte='#1a2450', unten='#54487c', sonne='#c8d0ff', dunst='#4c4c7c', umgebung='#7c84b4', wasser='#101a3c'), horizont=1000, sonne=(1100, 120, 16), sterne=.7, wolken=.02, ketten=[K(960, 200, '#2c3460', .4, z=3), K(1010, 170, '#222c48', .15, z=3, wald=14)], fuss=1040, wasser=1040, tag=.3, lampen=1.2, nebel=.25, vorn=[feuerwerk]),
 'j-ostern': dict(bild='osterstrauch', farben=dict(oben='#3f86c0', mitte='#a4d0dc', unten='#fff0c4', sonne='#fff0b4', dunst='#d4e4c0', umgebung='#d8dcc4', wasser='#4c8c84'), horizont=1040, sonne=(860, 560, 44), wolken=.2, ketten=[K(1040, 300, '#84a8a4', .55, z=3), K(1090, 190, '#7cac4c', .3, z=2, wald=8), K(1130, 110, '#88b83c', .1, z=2, wald=8)], fuss=1128, wasser=1130, tag=.72, nebel=.2, fern=.02, vorn=[zweig('#f6d4de', blueten=1, seite=1), treiben('#fff2b0', 60, 5)]),
 'j-sommer': dict(bild='segler', farben=dict(oben='#1c5c9c', mitte='#6cb4d4', unten='#ffe2a4', sonne='#ffdc90', dunst='#c4d8c8', umgebung='#d4d0bc', wasser='#145c84'), horizont=1040, sonne=(820, 740, 56), wolken=.18, ketten=[K(1050, 330, '#6c94a8', .55, z=3), K(1080, 150, '#4c7c50', .3, z=3, wald=14)], fuss=1130, wasser=1120, tag=.68, nebel=.2, fern=.02, vorn=[zweig('#6ca03c', seite=-1)]),
}
if __name__ == '__main__':
    orte = sys.argv[2:] or list(ORTE)
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for n in ex.map(ort, orte, [sys.argv[1]] * len(orte)): print('gemalt:', n, os.path.getsize(f'app/src/main/assets/orte/{n}.jpg') // 1024, 'KB')
