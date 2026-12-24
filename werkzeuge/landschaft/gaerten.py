"""Berechnet die Landkarte der Reise: zwölf Zen-Gärten von oben (1000 x 1700) mit einem durchgehenden Weg und je 15 Punkten.
python werkzeuge/landschaft/gaerten.py [Garten ...]   schreibt assets/karte/<name>.jpg, ohne Namen auch assets/karte.js mit Weg und Punkten"""
import sys, os, json, zlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.spatial import cKDTree
from PIL import Image, ImageDraw, ImageFilter
B, H = 1000, 1700
Y, X = np.mgrid[0:H, 0:B].astype(np.float32)
f = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
weich = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def legen(b, c, m): return b + (c - b) * m[..., None]
def rausch(rng, z, okt=5, rau=.5, h=H, b=B):
    s = np.zeros((h, b), np.float32); a = 1; g = 0
    for _ in range(okt):
        if z > b / 1.5: break
        n = rng.random((int(z * h / b) + 4, int(z) + 4)).astype(np.float32); s += a * np.asarray(Image.fromarray(n).resize((b, h), Image.BICUBIC)); g += a; a *= rau; z *= 2
    return s / g
def relief(h, k=1.): # Licht von links oben
    gy, gx = np.gradient(h); return np.clip(1 + k * (.62 * gx + .75 * gy), .25, 1.9)
def weg(nr): # Schlangenlinie, kommt unten in der Mitte durch das Tor und geht oben in der Mitte wieder hinaus
    rng = np.random.default_rng(nr * 31 + 5); k = [5, 4, 5, 6, 4, 5, 5, 4, 5, 6, 4, 5][nr]; t = np.linspace(0, 1, 3000); w = np.pi * k * t; s = 1 if nr % 2 else -1
    weite = np.interp(t, (np.arange(k) + .5) / k, rng.uniform(.215, .335, k)); x = .5 + s * np.sin(w) * weite; y = .905 - .805 * (t - .9 / (2 * np.pi * k) * np.sin(2 * w))
    p = np.stack([x * B, y * H], 1); p = np.concatenate([np.stack([np.full(150, B / 2), np.linspace(H + 60, p[0, 1], 150)], 1), p, np.stack([np.full(150, B / 2), np.linspace(p[-1, 1], -60, 150)], 1)])
    u = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))]); g = np.arange(0, u[-1], 2.); q = np.stack([gaussian_filter(np.interp(g, u, p[:, a]), 14, mode='nearest') for a in (0, 1)], 1); return q, np.concatenate([[0], np.cumsum(np.hypot(*np.diff(q, axis=0).T))])
def punkte(nr):
    p, u = weg(nr); z = u[-1]; an = np.linspace(218, z - 262, 15); return p, u, [int(np.searchsorted(u, a)) for a in an]

PROBE = None # Zum Bestimmen der offenen Wasserfläche: Wasser einmal schwarz und einmal weiß malen
def truhe(nr): # Freier Platz neben dem Wegende für die Truhe, weit genug weg von Weg und Punkten
    p, _, i = punkte(nr); pk = p[i]; best = None
    for y in range(125, 400, 5):
        for x in range(120, 881, 10):
            a, b = np.hypot(*(pk - [x, y]).T).min(), np.hypot(*(p - [x, y]).T).min()
            if a > 172 and b > 100: w = np.hypot(*(p[i[-1]] - [x, y])) + .6 * abs(y - 200); best = min(best or (1e9,), (w, x, y))
    return best[1:]

class Garten:
    def __init__(s, nr, name, ton):
        s.rng = np.random.default_rng(zlib.crc32(name.encode())); s.p, s.u, s.i = punkte(nr); s.licht = np.zeros((H, B, 3), np.float32); s.ton = ton; s.truhe = truhe(nr); s.belegt = [(*s.truhe, 74)]; s.lampen = []
        baum = cKDTree(s.p); d, i = baum.query(np.stack([X.ravel(), Y.ravel()], 1), workers=1); s.wd = d.reshape(H, B).astype(np.float32); s.wu = s.u[i].reshape(H, B).astype(np.float32)
        n = np.stack([X[::1], Y[::1]], 2) - s.p[i].reshape(H, B, 2); r = np.gradient(s.p, axis=0)[i].reshape(H, B, 2); s.wv = np.sign(n[..., 0] * r[..., 1] - n[..., 1] * r[..., 0]).astype(np.float32) * s.wd
        s.b = np.zeros((H, B, 3), np.float32); s.wasser_m = np.zeros((H, B), np.float32); s.n = rausch(s.rng, 5, 7); s.fein = rausch(s.rng, 160, 3)
    def frei(s, r, rand=0, zahl=1, wasser=None, luft=8):
        """Freie Plätze mit Abstand zum Weg, zu den Punkten und zueinander"""
        o = []; pk = s.p[s.i]
        for _ in range(zahl * 60):
            if len(o) >= zahl: break
            x, y = s.rng.uniform(-rand, B + rand), s.rng.uniform(110, H - 40); xi, yi = int(np.clip(x, 0, B - 1)), int(y)
            if s.wd[yi, xi] < r + 40 or np.hypot(*(pk - [x, y]).T).min() < r + 66 or any(np.hypot(x - a, y - c) < r + q + luft for a, c, q in s.belegt): continue
            if wasser is not None and (s.wasser_m[yi, xi] > .5) != wasser: continue
            s.belegt.append((x, y, r)); o.append((x, y))
        return o
    def fenster(s, x, y, r):
        x0, x1, y0, y1 = max(0, int(x - r)), min(B, int(x + r) + 1), max(0, int(y - r)), min(H, int(y + r) + 1); return (slice(y0, y1), slice(x0, x1)), X[y0:y1, x0:x1] - x, Y[y0:y1, x0:x1] - y
    def blob(s, dx, dy, r, un=.16):
        w = np.arctan2(dy, dx); q = sum(s.rng.uniform(.3, 1) / k * np.sin(k * w + s.rng.uniform(0, 6.3)) for k in (2, 3, 4, 6)); return r * (1 + un * q) - np.hypot(dx, dy)
    # Untergründe
    def gras(s, a, b, k=.55): c = f(a) + (f(b) - f(a)) * weich(.3, .7, s.n)[..., None]; s.b = c * relief(s.fein * 9 + rausch(s.rng, 40, 4) * 14, k)[..., None] * (.82 + .36 * s.fein[..., None])
    def sand(s, farbe, inseln, k=.5):
        m = np.ones((H, B), bool)
        for x, y, r in inseln: m &= np.hypot(X - x, Y - y) > r
        d = distance_transform_edt(m).astype(np.float32) if inseln else np.full((H, B), 999, np.float32); nah = weich(95, 78, d); h = np.cos(d * 2 * np.pi / 13) * nah + np.cos((Y + 20 * np.sin(X / 150) + 9 * np.sin(X / 61 + 2)) * 2 * np.pi / 13) * (1 - nah)
        s.b = f(farbe) * (relief(h * 2.0, k) * (.9 + .16 * s.fein) * (.93 + .14 * s.n))[..., None]
    def wasser(s, m, flach, tief):
        """m: Abstandsfeld, positiv im Wasser"""
        a = weich(-1.5, 1.5, m); t = weich(0, 130, m); probe = PROBE; n = rausch(s.rng, 14, 4); netz = np.exp(-np.abs(n - .5) * 46) * (1 - t * .55); c = f(flach) + (f(tief) - f(flach)) * np.clip(t + (s.n - .5) * .8, 0, 1)[..., None]
        c = c * relief(rausch(s.rng, 22, 3) * 16, .5)[..., None] + netz[..., None] * .13; c = c * (1 - .5 * np.exp(-np.clip(m, 0, None) / 9))[..., None]; ufer = np.exp(-np.clip(-m, 0, None) / 9) * (1 - a); s.b = legen(legen(s.b, s.b * .45, ufer), c if probe is None else np.full_like(s.b, probe), a); s.wasser_m = np.maximum(s.wasser_m, a)
    def schatten(s, m, dx, dy, r, k=.5): sh = gaussian_filter(np.roll(m, (int(dy), int(dx)), (0, 1)), r); return 1 - k * sh
    # Weg
    def pfad(s, art, farbe, br=36, kante='#6d6a60'):
        d, u, v = s.wd, s.wu, s.wv; m = weich(br + 1, br - 1, d); s.b *= s.schatten(m, 9, 12, 7, .55)[..., None]
        if art == 'kies':
            rand = weich(br + 9, br + 7, d); st = np.random.default_rng(3).random(900); q = (u // 24).astype(int) % 900; fuge = np.minimum(u % 24, 24 - u % 24); s.b = legen(s.b, f(kante) * (.75 + .5 * st[q])[..., None] * weich(0, 5, fuge)[..., None] * .95 + .02, rand); s.b = legen(s.b, f(farbe) * (relief(rausch(s.rng, 330, 2) * 5, .9) * (.94 + .12 * s.n))[..., None], weich(br - 1, br - 3, d))
        if art == 'platten':
            L = 62; st = np.random.default_rng(7).random((900, 3)); q = (u // L).astype(int) % 900; hu = np.abs(u % L - L / 2 + (st[q, 1] - .5) * 5); hb = br * (.88 + .2 * st[q, 0]); e = 14; sd = np.hypot(np.clip(hu - (L / 2 - 5 - e), 0, None), np.clip(np.abs(v + (st[q, 2] - .5) * 7) - (hb - e), 0, None)) - e + (s.fein - .5) * 5
            m = weich(1, -1, sd); s.b *= s.schatten(m, 5, 7, 4, .6)[..., None]; h = np.clip(-sd, 0, 7) * .5 + rausch(s.rng, 60, 4) * 9; s.b = legen(s.b, f(farbe) * ((.8 + .34 * st[q, 1]) * relief(h, .55))[..., None], m)
        if art == 'holz':
            L = 17; st = np.random.default_rng(9).random(2000); q = (u // L).astype(int) % 2000; fuge = np.minimum(u % L, L - u % L); mas = np.sin(v * .5 + st[q] * 40 + s.fein * 5) * .05; hb = br * (.97 + .06 * st[q]); m = weich(hb + 1, hb - 1, d); c = f(farbe) * ((.74 + .42 * st[q] + mas) * (.35 + .65 * weich(0, 2.4, fuge)))[..., None]
            s.b = legen(s.b, c, m); hol = weich(5.5, 4, np.abs(d - br + 5)); s.b = legen(s.b, f(farbe) * (.62 + .5 * (v < 0) * weich(4, 0, np.abs(d - br + 6)))[..., None], hol)
        x, y = s.truhe; w, dx, dy = s.fenster(x, y, 100); r = np.hypot(dx, dy); st = np.random.default_rng(4).random(12); k = ((np.arctan2(dy, dx) + np.pi) / (2 * np.pi) * 12); q = k.astype(int) % 12; fuge = np.minimum(k % 1, 1 - k % 1) * r * .52 # rundes Podest
        m = weich(63, 61, r); s.b[w] *= s.schatten(m, 8, 10, 6, .6)[..., None]; h = np.where(r > 44, .8 + .3 * st[q], .98) * (.55 + .45 * np.where(r > 44, weich(0, 3, fuge), 1) * weich(0, 3, np.abs(r - 44))) * (1 - .1 * (dx * .62 + dy * .75) / 60); s.b[w] = legen(s.b[w], f('#a8a294') * (h * (.84 + .32 * s.fein[w]))[..., None], m)
    # Dinge
    def fels(s, x, y, r, farbe='#8b8a86', moos=None, schnee=0):
        w, dx, dy = s.fenster(x, y, r * 2.2 + 8); un = s.rng.uniform(.75, 1.1); sd = s.blob(dx, dy / un, r, .17); m = weich(-1, 1, sd); s.b[w] *= s.schatten(m, r * .22, r * .28, r * .12 + 1, .62)[..., None]
        n = rausch(s.rng, 6, 5, .55, *dx.shape); h = np.sqrt(np.clip(sd / r, 0, 1)) * r * .85 + np.abs(n - .5) * r * 1.1; li = relief(gaussian_filter(h, .8), .62); c = f(farbe) * (li * (.8 + .4 * n))[..., None]
        if moos: c = legen(c, f(moos) * (li * (.7 + .6 * n))[..., None], weich(.45, .6, n + .12 * sd / r))
        if schnee: c = legen(c, np.array([.93, .96, 1.]) * np.clip(li, .7, 1.1)[..., None], weich(.15, .4, sd / r + (n - .5)))
        s.b[w] = legen(s.b[w], c, m)
    def insel(s, x, y, r, a='#4c6a2c', b='#7d9a45'):
        w, dx, dy = s.fenster(x, y, r * 1.5 + 14); sd = s.blob(dx, dy, r, .13); m = weich(-1, 1, sd); s.b[w] *= s.schatten(m, 4, 5, 4, .55)[..., None]; n = s.n[w]; h = np.sqrt(np.clip(sd / 26, 0, 1)) * 13 + s.fein[w] * 8; s.b[w] = legen(s.b[w], (f(a) + (f(b) - f(a)) * weich(.3, .7, n + s.fein[w] * .4 - .2)[..., None]) * relief(h, .6)[..., None], m)
    def baum(s, x, y, r, farben, form='rund', dicht=1., hoch=.42):
        """Krone aus Büscheln, jedes Büschel links oben hell und rechts unten dunkel"""
        R = int(r * 1.35 + 8); im = Image.new('RGBA', (2 * R, 2 * R)); d = ImageDraw.Draw(im); rng = s.rng; n = 11; bue = [(np.cos(w) * r * q, np.sin(w) * r * q, r * g) for w, q, g in [(i * 6.283 / 7 + rng.uniform(-.3, .3), rng.uniform(.56, .72), rng.uniform(.36, .46)) for i in range(7)] + [(i * 2.1 + rng.uniform(-.4, .4), rng.uniform(.2, .32), rng.uniform(.38, .46)) for i in range(3)] + [(0, 0, .4)]]
        F = [f(c) for c in farben]
        for j, (cx, cy, q) in enumerate(bue):
            k = int(q * q * .34 * dicht); w = rng.uniform(0, 6.283, k); a = np.sqrt(rng.random(k)) * q; px, py = np.cos(w) * a, np.sin(w) * a; l = -(px * .62 + py * .75) / q
            for t in np.argsort(l + rng.normal(0, .22, k)):
                c = F[rng.integers(len(F))] * np.clip(.62 + .5 * l[t] + .012 * j + rng.normal(0, .07), .2, 1.35); g = rng.uniform(.045, .08) * r * (1 if form == 'rund' else 1.35) + 1.4; mx, my = R + cx + px[t], R + cy + py[t]; col = tuple(int(v * 255) for v in np.clip(c, 0, 1)) + (255,)
                if form == 'rund': d.ellipse([mx - g, my - g * .85, mx + g, my + g * .85], fill=col)
                else:
                    z = np.arctan2(my - R, mx - R) + rng.normal(0, .5); v = np.array([np.cos(z), np.sin(z)]); o = np.array([-v[1], v[0]]); lang, schmal = (g * 2.1, g * .42) if form == 'nadel' else (g * 1.5, g * .62); P = np.array([mx, my]); d.polygon([tuple(P - v * lang), tuple(P + o * schmal), tuple(P + v * lang), tuple(P - o * schmal)], fill=col)
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(.55)), np.float32) / 255; S = int(r * .55) + 6; g = np.pad(a[..., 3], S); x0, y0 = int(x) - R - S, int(y) - R - S; sh = 1 - .55 * gaussian_filter(np.roll(g, (int(r * hoch), int(r * hoch * .8)), (0, 1)), r * .07 + 1)
        def setze(feld, ox, oy, was):
            hh, bb = feld.shape[:2]; ax, ay, ex, ey = max(0, ox), max(0, oy), min(B, ox + bb), min(H, oy + hh)
            if ex > ax and ey > ay: was((slice(ay, ey), slice(ax, ex)), feld[ay - oy:ey - oy, ax - ox:ex - ox])
        def dunkel(w, q): s.b[w] *= q[..., None]
        def farbe(w, q): s.b[w] = legen(s.b[w], q[..., :3], q[..., 3])
        setze(sh, x0, y0, dunkel); setze(a, int(x) - R, int(y) - R, farbe)
    def malen(s, fn, r=.8, faktor=1): im = Image.new('RGBA', (B, H)); fn(ImageDraw.Draw(im)); a = np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255; al = a[..., 3]; s.b = legen(s.b, a[..., :3] / np.maximum(al, 1e-3)[..., None], al * faktor)
    def streu(s, farben, n, g=4, wo=None):
        def fn(d):
            for _ in range(n):
                x, y = s.rng.uniform(0, B), s.rng.uniform(0, H); r = s.rng.uniform(.5, 1.2) * g; c = f(farben[s.rng.integers(len(farben))]) * s.rng.uniform(.8, 1.1)
                if wo is None or wo[int(y), int(x)]: d.ellipse([x - r, y - r * .65, x + r, y + r * .65], fill=tuple(int(v * 255) for v in np.clip(c, 0, 1)) + (255,))
        s.malen(fn, .6)
    def blaetter(s, n, bluete=.3, farben=('#3f7a45', '#5d9450', '#2f6440')):
        for x, y in s.frei(20, 0, n, True, -12):
            r = s.rng.uniform(17, 34); w, dx, dy = s.fenster(x, y, r + 14); q = np.hypot(dx, dy); a = np.arctan2(dy, dx); k = s.rng.uniform(-3, 3); sp = np.abs((a - k + np.pi) % (2 * np.pi) - np.pi); m = weich(1, -1, q - r) * weich(.12, .2, sp); s.b[w] *= s.schatten(m, 4, 5, 3, .5)[..., None]
            s.b[w] = legen(s.b[w], f(farben[s.rng.integers(len(farben))]) * ((.86 + .1 * np.cos(a * 11) + .22 * q / r) * (1 - .18 * (dx * .6 + dy * .7) / r))[..., None], m)
            if s.rng.random() < bluete: s.lotus(x + s.rng.uniform(-9, 9), y + s.rng.uniform(-9, 9), r * .8)
    def lotus(s, x, y, r):
        def fn(d):
            for lage, (q, c, n) in enumerate([(1, '#c9668c', 9), (.78, '#eb9cb8', 8), (.52, '#ffd9e4', 6)]):
                for i in range(n): w = i * 6.283 / n + lage * .35; v = np.array([np.cos(w), np.sin(w)]); o = np.array([-v[1], v[0]]); P = np.array([x, y]); d.polygon([tuple(P), tuple(P + v * r * q * .55 + o * r * q * .24), tuple(P + v * r * q), tuple(P + v * r * q * .55 - o * r * q * .24)], fill=tuple(int(z * 255) for z in f(c) * (1 - .16 * (v @ [.6, .7]))) + (255,))
            d.ellipse([x - r * .17, y - r * .17, x + r * .17, y + r * .17], fill=(242, 200, 80, 255))
        s.malen(fn, .5)
    def koi(s, n):
        for x, y in s.frei(34, 0, n, True, 0):
            w0 = s.rng.uniform(0, 6.283); c = [('#f2efe6', '#d9541e'), ('#e8661f', '#f7e6d2'), ('#f4c24a', '#f4c24a'), ('#f3f0ea', '#c23a22')][s.rng.integers(4)]; bieg = s.rng.uniform(-.5, .5); P = []; q = np.array([x, y]); w = w0
            for i in range(24): P.append(q.copy()); w += bieg / 14; q = q + np.array([np.cos(w), np.sin(w)]) * 3
            br = [4, 7, 9, 10, 10.5, 10.5, 10, 9.6, 9, 8.4, 7.6, 7, 6.2, 5.5, 4.8, 4, 3.4, 3, 3.6, 5, 6.4, 7.4, 7.6, 6]
            def fn(d, dunkel=False):
                for i, (p, g) in enumerate(zip(P, br)):
                    o = 13 if dunkel else 0; fl = c[1] if (3 < i < 9 or 12 < i < 16) else c[0]; d.ellipse([p[0] - g + o, p[1] - g + o, p[0] + g + o, p[1] + g + o], fill=(8, 28, 34, 150) if dunkel else tuple(int(v * 255) for v in f(fl)) + (255,))
                if not dunkel:
                    for z in (1, -1): v = P[6] - P[4]; v = v / np.hypot(*v); o = np.array([-v[1], v[0]]) * z; d.polygon([tuple(P[5] + o * 8), tuple(P[7] + o * 20 + v * 5), tuple(P[8] + o * 8)], fill=tuple(int(v * 235) for v in f(c[0])) + (210,))
            s.malen(lambda d: fn(d, True), 3, .8); s.malen(fn, .8, .92)
    def dach(s, x, y, r, w0, farbe='#4a4f58', gold=True):
        w, dx, dy = s.fenster(x, y, r * 2.1); c, q = np.cos(w0), np.sin(w0); a, b = dx * c + dy * q, -dx * q + dy * c; e = np.maximum(np.abs(a), np.abs(b)); ec = np.minimum(np.abs(a), np.abs(b)); sd = r + 9 * (ec / r) ** 3 - e; m = weich(-1, 1, sd); s.b[w] *= s.schatten(m, r * .3, r * .38, r * .08, .62)[..., None]
        seite = np.where(np.abs(a) > np.abs(b), a * c * .62 / np.maximum(np.abs(a), 1) + a * q * .75 / np.maximum(np.abs(a), 1), -b * q * .62 / np.maximum(np.abs(b), 1) + b * c * .75 / np.maximum(np.abs(b), 1)); laengs = np.where(np.abs(a) > np.abs(b), b, a)
        col = f(farbe) * ((1 - .55 * seite) * (.86 + .2 * np.cos(laengs * 2 * np.pi / 11)) * (.75 + .35 * e / r) * (.92 + .16 * s.fein[w]))[..., None]; grat = weich(4.5, 2.5, np.abs(np.abs(a) - np.abs(b))); col = legen(col, f(farbe) * 1.55, grat * .8); col = legen(col, f(farbe) * .45, weich(5, 2, sd)); s.b[w] = legen(s.b[w], col, m)
        t = np.hypot(dx, dy); s.b[w] = legen(s.b[w], (f('#d9b04c') if gold else f(farbe) * 1.6) * (1.1 - .5 * (dx + dy) / 14)[..., None], weich(9, 7, t))
    def laterne(s, x, y, r=24, an=1.):
        s.lampen.append([round(x / B * 100, 1), round(y / H * 100, 1)])
        w, dx, dy = s.fenster(x, y, r * 2.4); a = np.arctan2(dy, dx); e = np.hypot(dx, dy) * np.cos((a + np.pi / 6) % (np.pi / 3) - np.pi / 6); m = weich(1, -1, e - r); s.b[w] *= s.schatten(m, r * .4, r * .5, r * .12, .6)[..., None]; k = np.floor((a + np.pi / 6) / (np.pi / 3)) * np.pi / 3
        s.b[w] = legen(s.b[w], f('#a19d92') * ((1 - .42 * (np.cos(k) * .62 + np.sin(k) * .75)) * (.8 + .4 * s.fein[w]) * (.8 + .3 * e / r))[..., None], m); s.b[w] = legen(s.b[w], f('#c9c4b6') * (1 - .03 * (dx + dy))[..., None], weich(r * .3, r * .22, np.hypot(dx, dy)))
        if an: q = np.hypot(X - x, Y - y); s.licht += ((np.exp(-(q / 150) ** 2) * .55 + np.exp(-(q / 60) ** 2) * .6) * an)[..., None] * np.array([1, .66, .3], np.float32)
    def mauer(s, farbe):
        """Gartenmauer mit Ziegeldach am oberen Rand, in der Mitte ein Tor über dem Weg"""
        for x0, x1, h in ((-9, B + 9, 40), (375, 625, 66)):
            m = (weich(x0 - 1, x0 + 1, X) * weich(x1 + 1, x1 - 1, X) * weich(h + 1, h - 1, Y)); s.b *= s.schatten(m, 0, 20, 9, .6)[..., None] if h > 50 else s.schatten(m, 6, 16, 8, .6)[..., None]
            first = h * .42; c = f(farbe) * (np.where(Y < first, 1.22, .82) * (.78 + .3 * np.abs(np.cos(X * np.pi / 15))) * (.9 + .2 * s.fein))[..., None]; c = legen(c, f(farbe) * 1.7, weich(5, 3, np.abs(Y - first))); c = legen(c, f(farbe) * .42, weich(h - 6, h - 3, Y)); s.b = legen(s.b, c, m)
    def fertig(s, name):
        v = 1 - .34 * weich(.5, 1.0, np.abs(X / B - .5) * 1.9); b = s.b * f(s.ton)[None, None] * 1.12 * v[..., None]; b = b + s.b * s.licht * 1.25 + s.licht * .1; g = b.mean(2, keepdims=True); b = g + (b - g) * 1.06; b = b + gaussian_filter(np.clip(b - .8, 0, None), (12, 12, 0)) * .5; b = b / (1 + np.clip(b - .85, 0, None) * .7)
        os.makedirs('app/src/main/assets/karte', exist_ok=True); Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)).save(f'app/src/main/assets/karte/{name}.jpg', quality=80, optimize=True, progressive=True)

ROSA = ('#f08bb0', '#e5719d', '#f9b8cf', '#d95c8c'); GRUEN = ('#5f8f3a', '#4b7a32', '#7ba648', '#3d6a30'); KIEFER = ('#2f5a3c', '#3c6b42', '#264c36', '#4b7a4a'); AHORN = ('#c8371e', '#e0561f', '#a82a1c', '#ee7d2a'); GOLD = ('#e3a42a', '#d98a20', '#f0c04a'); SCHNEE = ('#eef4fb', '#dbe7f3', '#ffffff', '#8aa59a', '#c6d6e6')
def baeume(g, farben, zahl, r=(58, 96), form='rund', rand=60, **k):
    for q in np.sort(g.rng.uniform(*r, zahl))[::-1]:
        for x, y in g.frei(q * .92, rand, 1, **k): g.baum(x, y, q, farben, form)
def felsen(g, zahl, r=(16, 40), wasser=None, **k):
    for q in np.sort(g.rng.uniform(*r, zahl))[::-1]:
        for x, y in g.frei(q, 0, 1, wasser, 3): g.fels(x, y, q, **k)
def teich(g, stellen, *farben):
    m = np.full((H, B), -999, np.float32)
    for x, y, r in stellen: dx, dy = X - x, (Y - y) * 1.15; m = np.maximum(m, g.blob(dx, dy, r, .2))
    g.wasser(m, *farben)
def ufer(g, n):
    m = (g.wasser_m > .5); d = distance_transform_edt(~m); yy, xx = np.where((d > 1) & (d < 7) & (g.wd > 62))
    for i in g.rng.choice(len(yy), min(n, len(yy)), replace=False): g.fels(xx[i], yy[i], g.rng.uniform(8, 19), '#8d8b84', moos='#5f7a3a' if g.rng.random() < .4 else None)
def see(g, flach, tief): # Wasser überall, Ufer an beiden Seiten
    l, r = (80 + 90 * (rausch(g.rng, 2, 4)[:, :1] - .5) * 2, 80 + 90 * (rausch(g.rng, 2, 4)[:, :1] - .5) * 2); g.wasser(np.minimum(X - l, B - X - r) + (g.n - .5) * 50, flach, tief)

def steingarten(g):
    ins = [(x, y, r) for r in (92, 84, 78, 70, 60, 52) for x, y in g.frei(r, 10, 1)]; g.sand('#ddd0b4', ins); g.pfad('platten', '#77756f')
    for j, (x, y, r) in enumerate(ins):
        g.insel(x, y, r * .82)
        for k in range(3 if j % 2 else 2): w = k * 2.2 + j; g.fels(x + np.cos(w) * r * .38, y + np.sin(w) * r * .36, r * g.rng.uniform(.2, .34), '#85837f')
        if j % 2 == 0: g.baum(x - r * .1, y - r * .12, r * .55, ROSA)
    baeume(g, ROSA, 5, (56, 90)); felsen(g, 14, (12, 26)); g.streu(['#f4a9c4', '#fbd0df'], 260, 3.4)
def moosgarten(g):
    g.gras('#3f5f24', '#7c9a3e', .75); teich(g, [(x, y, 78) for x, y in g.frei(82, 0, 2)], '#4a8a80', '#1c4b50'); ufer(g, 34); g.pfad('platten', '#8a8880'); felsen(g, 24, (18, 46), False, moos='#64853a'); baeume(g, KIEFER, 7, (50, 92), 'nadel', wasser=False); baeume(g, GRUEN, 6, (34, 58), wasser=False); g.streu(['#a9c25a', '#dfe6a4'], 260, 2.6, g.wd > 45)
def koiteich(g):
    g.gras('#557a30', '#8bab4a'); see(g, '#46b3a4', '#12606c'); ufer(g, 60); g.pfad('holz', '#a9794a', 38); g.blaetter(26, .22); baeume(g, GRUEN, 8, (52, 92), wasser=False); baeume(g, ROSA, 3, (50, 74), wasser=False)
def bambushain(g):
    g.gras('#3c4f22', '#68762f', .7); g.streu(['#b59a55', '#8f8040', '#c9b46a'], 1500, 4.2); g.pfad('kies', '#cbb98e', 34); felsen(g, 8, (18, 34), moos='#5f7f35')
    for _ in range(3): baeume(g, ('#6fa03a', '#8dbb4c', '#4f8232', '#a9cf62'), 13, (42, 84), 'nadel', 70, luft=-26)
def kirschgarten(g):
    g.gras('#5b8536', '#94b553'); teich(g, [(x, y, 84) for x, y in g.frei(86, 0, 1)], '#5cb0ac', '#1f646e'); ufer(g, 20); g.streu(['#f7b9cf', '#fbd7e3', '#f19abb'], 1100, 4.2, g.wasser_m < .5); g.pfad('kies', '#e2d3b2', 35); baeume(g, ROSA, 13, (54, 100), wasser=False); felsen(g, 9, (14, 28), False); g.streu(['#fbd0df'], 240, 3.6)
def teegarten(g):
    q = Y + 60 * np.sin(X / 210 + 1) + 34 * np.sin(X / 90); h = np.abs(np.cos(q * np.pi / 46)) ** .55; g.b = (f('#6b5a36') + (f('#5f9a34') - f('#6b5a36')) * weich(.35, .6, h)[..., None]) * (relief(gaussian_filter(h, 1.5) * 24 + g.fein * 15, .62) * (.7 + .3 * h) * (.75 + .5 * g.fein))[..., None]
    for k, (x, y) in enumerate(g.frei(92, 0, 2)): g.insel(x, y, 104, '#7a8a4a', '#a3b060'); g.dach(x, y, 66, .3 + k * .5, '#59504a')
    g.pfad('kies', '#d8c49a', 35); baeume(g, GRUEN, 7, (44, 82)); felsen(g, 6, (14, 26)); [g.laterne(x, y, 21, .35) for x, y in g.frei(26, 0, 4)]
def ahornpfad(g):
    g.gras('#6a5a26', '#9a8a3a', .7); teich(g, [(x, y, 80) for x, y in g.frei(84, 0, 1)], '#4c8f90', '#1d4c58'); ufer(g, 20); g.streu(['#d2491f', '#e8862c', '#b8321c', '#f0b040'], 1900, 4.6, g.wasser_m < .5); g.pfad('platten', '#8b8379'); baeume(g, AHORN, 10, (54, 98), 'blatt', wasser=False); baeume(g, GOLD, 5, (46, 80), 'blatt', wasser=False); felsen(g, 9, (15, 32), False, moos='#7a7a35'); g.streu(['#e2622a', '#f2b24a'], 170, 4.5)
def reisterrassen(g):
    n = gaussian_filter(rausch(g.rng, 2.2, 3, .4), 14); q = n * 9 + Y / H * 4; st = np.floor(q); r = q - st; d = np.minimum(r, 1 - r) / np.maximum(np.hypot(*np.gradient(q)), 1e-4); z = np.array([.62, .95, .2, .78, .5, .88, .3])[st.astype(int) % 7]
    c = np.where((z > .42)[..., None], f('#79aa3e') * (.7 + .5 * z)[..., None], f('#8fb9b4')); reihe = .5 + .5 * np.cos(np.minimum(d, 400) * 2 * np.pi / 12); c = c * (np.where(z > .42, .72 + .34 * reihe, .9 + .12 * g.n) * (.86 + .28 * g.fein))[..., None]; c = np.where((z <= .42)[..., None], c + (reihe ** 6 * .1 * g.fein)[..., None] * f('#6f9a35') * -4 * .3, c)
    g.b = c * (1 - .5 * weich(34, 4, r / np.maximum(np.hypot(*np.gradient(q)), 1e-4)))[..., None]; g.b = legen(g.b, f('#80703e') * (.8 + .4 * g.fein)[..., None], weich(9, 6, d)); g.b = legen(g.b, f('#9db14e') * (.8 + .4 * g.fein)[..., None], weich(5, 3, d)); g.pfad('kies', '#cdb98a', 34)
    for x, y in g.frei(74, 0, 2): g.dach(x, y, 54, g.rng.uniform(0, 1.5), '#8a6f42', False)
    baeume(g, GRUEN, 7, (36, 66)); felsen(g, 6, (12, 24))
def lotussee(g):
    g.gras('#47662c', '#718f42'); see(g, '#3f8f78', '#0f4440'); ufer(g, 50); g.pfad('holz', '#8a6a4c', 38); g.blaetter(120, .34); baeume(g, KIEFER, 6, (52, 88), 'nadel', wasser=False); baeume(g, GRUEN, 5, (46, 76), wasser=False)
def laternengarten(g):
    g.gras('#46602f', '#76904a'); teich(g, [(x, y, 82) for x, y in g.frei(86, 0, 2)], '#4a8c98', '#1a4358'); ufer(g, 34); g.pfad('platten', '#a09a8c'); [g.laterne(x, y, 25, .8) for x, y in g.frei(28, 0, 15, False, 60)]; baeume(g, ROSA, 5, (52, 84), wasser=False); baeume(g, KIEFER, 7, (48, 88), 'nadel', wasser=False); felsen(g, 8, (14, 28), False)
def schneegarten(g):
    g.b = f('#e6edf5') * (relief(gaussian_filter(rausch(g.rng, 9, 4), 3) * 95 + g.fein * 3, .5) * (.94 + .08 * g.n))[..., None]; teich(g, [(x, y, 86) for x, y in g.frei(88, 0, 2)], '#a9cfdd', '#5f93ac'); g.pfad('platten', '#8e929a'); baeume(g, SCHNEE, 11, (50, 92), 'nadel', wasser=False); felsen(g, 16, (16, 38), False, schnee=1); baeume(g, ('#c8371e', '#e6edf5', '#d9e4ef'), 2, (40, 56), wasser=False); g.streu(['#ffffff'], 420, 3.2)
def mondgarten(g):
    ins = [(x, y, r) for r in (96, 88, 80, 72, 62, 52) for x, y in g.frei(r, 10, 1)]; g.sand('#d5dbe8', ins, .56); g.pfad('platten', '#7f8596')
    for j, (x, y, r) in enumerate(ins):
        g.insel(x, y, r * .8, '#3f5f4a', '#6f8f68')
        if j == 0: g.dach(x, y, r * .52, .4, '#505a78')
        else: g.fels(x + r * .25, y + r * .2, r * .3, '#8c92a4'); g.baum(x - r * .15, y - r * .15, r * .5, ('#e6e2f2', '#cfcbe6', '#f6f2ff', '#b3aed2') if j % 2 else KIEFER)
    [g.laterne(x, y, 22, .42) for x, y in g.frei(26, 0, 9, None, 60)]; baeume(g, ('#e6e2f2', '#cfcbe6', '#f6f2ff', '#b3aed2'), 5, (52, 82)); felsen(g, 9, (12, 26), farbe='#8c92a4')
GAERTEN = [(steingarten, '#fff6e6', '#5a5650'), (moosgarten, '#eef4dc', '#4c4f4a'), (koiteich, '#fffbe8', '#54504c'), (bambushain, '#f4f6d8', '#565240'), (kirschgarten, '#fff4ea', '#5c4a50'), (teegarten, '#fff7dc', '#5e5244'), (ahornpfad, '#ffeed2', '#584a44'), (reisterrassen, '#fff8e0', '#6a5a40'), (lotussee, '#e6f2e4', '#44504c'), (laternengarten, '#7f86b4', '#4c4a58'), (schneegarten, '#f0f5ff', '#6c7684'), (mondgarten, '#7d8cc4', '#4a5066')]
def mache(nr):
    global PROBE; fn, ton, dach = GAERTEN[nr]; name = fn.__name__; bild = []
    for PROBE in ([0., 1., None] if name in ('koiteich', 'lotussee') else [None]): g = Garten(nr, name, ton); fn(g); g.mauer(dach); bild.append(g.b)
    if len(bild) > 1: # Maske: wo Wasser offen liegt. Dort schwimmen im Spiel die Kois, unter Steg und Blättern hindurch
        a = weich(.2, .5, (bild[1] - bild[0]).mean(2)); im = Image.fromarray((a * 255).astype(np.uint8)).resize((B // 2, H // 2), Image.BOX); w = Image.new('RGBA', im.size, (255, 255, 255, 0)); w.putalpha(im); w.save(f'app/src/main/assets/karte/{name}-wasser.webp', quality=60, alpha_quality=70)
    g.fertig(name); return name, g.lampen
if __name__ == '__main__':
    namen = [x[0].__name__ for x in GAERTEN]; w = [namen.index(n) for n in sys.argv[1:]] or range(12)
    LAMPEN = {}
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        for n, lampen in ex.map(mache, w): LAMPEN[n] = lampen; print('gemalt:', n, os.path.getsize(f'app/src/main/assets/karte/{n}.jpg') // 1024, 'KB', flush=True)
    if not sys.argv[1:]:
        o = []
        for nr in range(12): # Weg als Linienzug: Anfang, 15 Punkte, Ende, dazwischen je 8 Schritte
            p, u, i = punkte(nr); st = [int(np.argmin(np.abs(p[:, 1] - H))), *i, int(np.argmin(np.abs(p[:, 1])))]; l = [p[int(j)] for a, b in zip(st, st[1:]) for j in np.linspace(a, b, 8, endpoint=False)] + [p[-1]]; o.append([[round(float(x) / B * 100, 1), round(float(y) / H * 100, 1)] for x, y in l])
        open('app/src/main/assets/karte.js', 'w', encoding='utf-8', newline='\n').write('/* Berechnet mit werkzeuge/landschaft/gaerten.py: Weg je Garten in Prozent, Punkt n (0 bis 14) liegt an Stelle (n + 1) * 8 */\nconst KARTE = ' + json.dumps(o, separators=(',', ':')) + ';\n/* Platz der Truhe und der Laternen je Garten, ebenfalls in Prozent */\nconst TRUHEN = ' + json.dumps([[round(x / B * 100, 1), round(y / H * 100, 1)] for x, y in map(truhe, range(12))]) + ', LAMPEN = ' + json.dumps([LAMPEN[n] for n in namen], separators=(',', ':')) + ';\n')
