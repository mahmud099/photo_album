"""Creates the placeholder photos, covers and music. Not needed once you add your own."""
import os, json, subprocess, wave, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets')

def C(h): return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)

def gradient(w, h, stops):
    y = np.linspace(0, 1, h)
    pos = np.linspace(0, 1, len(stops))
    cols = np.stack([np.interp(y, pos, [C(s)[i] for s in stops]) for i in range(3)], 1)
    return np.repeat(cols[:, None, :], w, 1)

def glow(a, cx, cy, r, color, k=1.0):
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    g = np.exp(-(((xx-cx)**2 + (yy-cy)**2) / (r*r)))[..., None] * k
    a += (C(color) - a) * np.clip(g, 0, 1)

def ridge(rng, w, base, amp, rough=5):
    x = np.linspace(0, 1, w); y = np.zeros(w)
    for o in range(rough):
        n = 3 * 2**o
        y += np.interp(x, np.linspace(0, 1, n+1), rng.uniform(-1, 1, n+1)) * amp / 1.8**o
    return base + y

def fill(a, top, color, haze=None):
    h, w = a.shape[:2]
    yy = np.arange(h)[:, None]
    m = np.clip(yy - top[None, :] + .5, 0, 1)[..., None]
    col = np.ones_like(a) * C(color)
    if haze:
        t = np.clip((yy - top[None, :]) / (h*.25), 0, 1)[..., None]
        col = C(haze) + (col - C(haze)) * (.35 + .65*(1-t))
    a += (col - a) * m

SKIES = [['0b1d3a','3d6e99','f2b880'], ['102a4c','5c93b8','d9ecf2'], ['1b1f4a','7a5c8e','f6a97a'],
         ['04101f','12385c','4f94ad'], ['2a5d84','9cc7d6','f4e3c8'], ['241b3a','b0566a','ffc98a']]

def mountains(rng, w, h, v):
    a = gradient(w, h, SKIES[v % 6])
    glow(a, w*rng.uniform(.2,.8), h*rng.uniform(.3,.5), w*.22, 'fff1d0', .8)
    far, near = C(SKIES[v % 6][1]), C('06121f')
    for i in range(5):
        t = i/4
        col = far*(1-t) + near*t
        fill(a, ridge(rng, w, h*(.5+.1*i), h*(.11-.012*i)), '%02x%02x%02x' % tuple(int(c) for c in col),
             haze='%02x%02x%02x' % tuple(int(c) for c in (col*.55 + C(SKIES[v%6][2])*.45)))
    return a

def sea(rng, w, h, v):
    a = gradient(w, h, SKIES[v % 6])
    hz = int(h*rng.uniform(.36,.55)); sx = w*rng.uniform(.25,.75)
    glow(a, sx, hz*.82, w*.09, 'fff6dd', 1); glow(a, sx, hz*.85, w*.35, SKIES[v%6][2], .5)
    water = gradient(w, h-hz, [SKIES[v%6][1], '0a2c48', '041220'])
    a[hz:] = water
    yy, xx = np.mgrid[0:h-hz, 0:w]
    d = (yy+6) / (h-hz)
    wave_ = np.sin(yy/(1.5+d*7) + np.sin(xx/(14+d*60)+yy/17)*2.2) * np.sin(xx/(9+d*45) - yy/(5+d*9))
    a[hz:] += wave_[..., None] * (10+22*d[..., None])
    refl = np.exp(-((xx-sx)/(w*.04 + d*w*.12))**2) * np.clip(wave_*1.6, 0, 1)
    a[hz:] += (C('ffe6b8') - a[hz:]) * refl[..., None]*.85
    return a

def forest(rng, w, h, v):
    skies = [['bfe0d8','4f8a80','0d2a2c'], ['e9e2c4','6f9c8c','102c2a'], ['a9cbe0','3a6d86','08202e']]
    a = gradient(w, h, skies[v % 3])
    glow(a, w*rng.uniform(.3,.7), h*.2, w*.4, 'fffbe6', .7)
    for layer in range(4):
        im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
        base = h*(.6+.13*layer)
        for _ in range(26 - layer*4):
            x = rng.uniform(-20, w+20); th = h*rng.uniform(.18,.34)*(1+layer*.35); tw = th*.2
            for k in range(7):
                yk = base - th + k*th/8
                d.polygon([(x, yk), (x - tw*(k+2)/8, yk+th/5), (x + tw*(k+2)/8, yk+th/5)], fill=255)
        d.rectangle([0, base-4, w, h], fill=255)
        m = np.array(im, float)[..., None]/255
        t = layer/3
        col = C(skies[v%3][1])*(1-t) + C('03100f')*t
        a += (col - a)*m
    return a

def city(rng, w, h, v):
    skies = [['0a1230','2b3f73','e08a6d'], ['04081a','102a52','3b7ea8'], ['1a1036','5b3a78','f29c6b']]
    a = gradient(w, h, skies[v % 3])
    hz = h*.72
    for layer, col in enumerate(['223658', '12223f', '070e1f']):
        im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im); x = -10
        wins = []
        while x < w:
            bw = rng.uniform(.04,.11)*w; top = hz - rng.uniform(.05,.36 - layer*.07)*h + layer*h*.07
            d.rectangle([x, top, x+bw, h], fill=255)
            for wy in range(int(top)+8, int(h*.92), 11):
                for wx in range(int(x)+5, int(x+bw)-5, 9):
                    if rng.random() < .14: wins.append((wx, wy))
            x += bw + rng.uniform(0, 6)
        m = np.array(im, float)[..., None]/255
        a += (C(col) - a)*m
        for wx, wy in wins:
            if 0 <= wx < w-4 and 0 <= wy < h-5: a[wy:wy+5, wx:wx+3] = C(['ffd9a0','a8e6ff','fff1c9'][int(rng.integers(3))])
    glow(a, w*.5, hz, w*.55, skies[v%3][2], .18)
    return a

def bokeh(rng, w, h, v):
    pals = [['071528','123a5e',['67d9f5','38bdf8','ffffff','ffd39b']], ['1d1020','4a2540',['ffb27a','ff8d8d','ffe4b0','9ad8ff']],
            ['041a1c','0d4a4c',['8ff5da','ffffff','ffe9a8','38bdf8']]]
    p = pals[v % 3]
    a = gradient(w, h, [p[0], p[1], p[0]])
    im = Image.fromarray(a.astype(np.uint8)).convert('RGBA')
    for layer, blur in enumerate([14, 6, 1.5]):
        o = Image.new('RGBA', (w, h), (0,0,0,0)); d = ImageDraw.Draw(o)
        for _ in range(22 - layer*6):
            r = rng.uniform(.02,.11)*w; x, y = rng.uniform(0,w), rng.normal(h*.55, h*.22)
            c = tuple(int(q) for q in C(p[2][int(rng.integers(4))]))
            d.ellipse([x-r,y-r,x+r,y+r], fill=c+(int(rng.uniform(30,95)),), outline=c+(130,), width=2)
        im = Image.alpha_composite(im, o.filter(ImageFilter.GaussianBlur(blur)))
    return np.array(im.convert('RGB'), float)

def people(rng, w, h, v):
    a = sea(rng, w, h, [2,5,0,4][v % 4])
    gy = h*.82
    fill(a, ridge(rng, w, gy, h*.015, 3), '050b14')
    im = Image.new('L', (w*2, h*2), 0); d = ImageDraw.Draw(im)
    n = 2 + v % 4
    for i in range(n):
        x = w*2*(.5 + (i-(n-1)/2)*.13 + rng.uniform(-.02,.02)); ph = h*2*rng.uniform(.24,.3); f = gy*2 + 14
        u = ph/10
        d.ellipse([x-u*.8, f-ph, x+u*.8, f-ph+u*1.8], fill=255)
        d.rounded_rectangle([x-u*1.15, f-ph+u*1.9, x+u*1.15, f-u*3.8], radius=u, fill=255)
        for s in (-1,1):
            d.line([(x+s*u*.5, f-u*4.2), (x+s*u*.9, f)], fill=255, width=int(u*.85))
            up = rng.random() < .3
            d.line([(x+s*u*.9, f-ph+u*2.4), (x+s*u*(2.4 if up else 1.6), f-ph+u*(.4 if up else 5.6))], fill=255, width=int(u*.55))
    m = np.array(im.resize((w,h), Image.LANCZOS), float)[..., None]/255
    a += (C('04080f') - a)*m
    return a

def still(rng, w, h, v):
    pals = [('d8c7ae','8a6f58','2d5f7c','e9dfcf'), ('b9d3da','5f8a99','d9a066','f2efe6'), ('33465c','141f30','67a9c4','d6c3a5')]
    bg, table, obj, obj2 = pals[v % 3]
    a = gradient(w, h, [bg, bg, table]); ty = int(h*.66)
    a[ty:] = gradient(w, h-ty, [table, '1a1612'])
    for i in range(6):
        x = w*(-.2 + i*.24); glow(a, x + w*.25, h*.25, w*.05, 'fff6e2', .3)
    im = Image.fromarray(np.clip(a,0,255).astype(np.uint8)); d = ImageDraw.Draw(im, 'RGBA')
    cx = w*rng.uniform(.35,.6)
    d.ellipse([cx-w*.3, ty-10, cx+w*.34, ty+h*.06], fill=(0,0,0,60))
    rgb = lambda c: tuple(int(q) for q in C(c))
    vh, vw = h*.26, w*.11
    for k in range(7):
        sx, sy = cx + rng.uniform(-.2,.2)*w, ty - vh - rng.uniform(.04,.2)*h
        d.line([(cx, ty-vh*.8), (sx, sy)], fill=(58,92,74,255), width=3)
        r = w*rng.uniform(.025,.05)
        d.ellipse([sx-r,sy-r,sx+r,sy+r], fill=rgb(obj2)+(235,)); d.ellipse([sx-r*.3,sy-r*.3,sx+r*.3,sy+r*.3], fill=(222,160,80,255))
    d.rounded_rectangle([cx-vw, ty-vh, cx+vw, ty+8], radius=vw*.7, fill=rgb(obj)+(245,))
    d.rounded_rectangle([cx-vw*.65, ty-vh+12, cx-vw*.45, ty-20], radius=6, fill=(255,255,255,80))
    mx = cx + w*.24
    d.rounded_rectangle([mx-w*.075, ty-h*.1, mx+w*.075, ty+10], radius=10, fill=rgb(obj2)+(255,))
    d.arc([mx+w*.04, ty-h*.08, mx+w*.13, ty-h*.02], -90, 90, fill=rgb(obj2), width=7)
    return np.array(im, float)

MAKERS = {'mountains':mountains,'sea':sea,'forest':forest,'city':city,'bokeh':bokeh,'people':people,'still':still}
SIZES = [(720,960),(960,720),(800,800),(720,1080),(1080,720),(768,960)]

PHOTOS = {
 'Nature': [('forest','First Light in the Pines'),('mountains','Blue Ridges'),('sea','Quiet Tide'),('forest','Morning Mist'),('mountains','Above the Valley'),('sea','Glass Water'),('forest','Deep Green'),('mountains','Last Snow Line'),('sea','Evening Swell')],
 'Travel': [('city','Arrival Night'),('sea','Ferry Crossing'),('mountains','The Long Road North'),('city','Rooftops at Dusk'),('sea','Harbour Sunrise'),('city','Old Quarter Lights'),('mountains','Pass at Sundown'),('city','Across the River'),('sea','Island Hour')],
 'Friends': [('people','Golden Hour Walk'),('people','Shoreline Laughs'),('people','Waiting for Sunset'),('people','Side by Side'),('people','Summer Crew'),('people','One More Photo'),('people','The Usual Four'),('people','Homeward')],
 'Lifestyle': [('still','Slow Morning'),('still','Fresh Flowers'),('bokeh','Cafe Window'),('still','Sunday Table'),('city','After Work'),('still','Blue Vase'),('bokeh','Market Evening'),('still','Desk by the Window')],
 'Memories': [('sea','Where We Began'),('people','That August'),('bokeh','Festival Night'),('mountains','Grandfather Hills'),('people','Last Day of Term'),('forest','The Old Trail'),('city','First Apartment View'),('bokeh','Birthday Candles')],
 'Random Moments': [('bokeh','Rain on Glass'),('sea','Accidental Blue'),('city','Missed the Bus'),('still','Unplanned'),('bokeh','Passing Lights'),('forest','Wrong Turn'),('mountains','Window Seat'),('bokeh','Soft Focus')],
}
NOTES = {'Nature':'Stillness, weather and the colour of early hours.','Travel':'Somewhere new, seen for the first time.','Friends':'The people who made the day.','Lifestyle':'Small rituals from ordinary days.','Memories':'A moment worth returning to.','Random Moments':'Unplanned, and kept anyway.'}

def make_photos():
    out, i, seen = [], 0, {}
    for cat, items in PHOTOS.items():
        for kind, title in items:
            i += 1; seen[kind] = seen.get(kind, 0) + 1
            rng = np.random.default_rng(i*97)
            w, h = SIZES[(i*5 + i//6) % 6]
            a = MAKERS[kind](rng, w, h, seen[kind])
            yy, xx = np.mgrid[0:h, 0:w]
            a *= (1 - .28*(((xx/w-.5)**2 + (yy/h-.5)**2)*2))[..., None]
            a += rng.normal(0, 2.2, (h, w))[..., None]
            name = f'photo-{i:02d}.webp'
            Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{ROOT}/images/{name}', quality=72, method=6)
            out.append(dict(id=i, src=f'assets/images/{name}', title=title, category=cat, description=NOTES[cat], width=w, height=h,
                            date=f'{2022 + i % 5}-{1 + (i*7) % 12:02d}'))
    js = ('// Sample data. Replace the files in public/assets/images and edit this list.\n'
          '// width and height reserve space before an image loads (no layout shift).\n'
          'export const photos = [\n' + ''.join('  ' + json.dumps(p) + ',\n' for p in out) + '];\n')
    open(os.path.join(ROOT, '..', '..', 'src', 'data', 'photos.js'), 'w').write(js)

TRACKS = [('Tidewater', 220.0, [0,5,3,4], 2.0, 'sea', 0), ('Lantern Harbour', 196.0, [0,3,4,0], 1.6, 'city', 1),
          ('Pine Light', 246.94, [0,4,5,3], 2.4, 'forest', 1), ('Slow Return', 174.61, [5,3,0,4], 1.8, 'mountains', 5)]

def make_music():
    sr = 32000; major = [0,2,4,5,7,9,11]
    for n, (title, root, prog, bar, cover, v) in enumerate(TRACKS, 1):
        rng = np.random.default_rng(n)
        total = bar*16; L = np.zeros(int(sr*(total+3)))
        def add(f, start, dur, amp, attack, decay):
            t = np.arange(int(sr*dur))/sr
            env = np.minimum(1, t/attack) * np.exp(-t/decay) * np.minimum(1, (dur-t)/.25)
            s = (np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t) + .08*np.sin(6*np.pi*f*t)) * env * amp
            a = int(start*sr); L[a:a+len(s)] += s[:len(L)-a]
        def note(deg): return root * 2**((major[deg % 7] + 12*(deg//7))/12)
        for b in range(16):
            d = prog[b % 4]; t0 = b*bar
            for k in (0,2,4): add(note(d+k), t0, bar+.6, .07, .5, 3)
            add(note(d)/2, t0, bar, .12, .05, 1.4)
            if b >= 2:
                for j in range(4):
                    if rng.random() < .8: add(note(d + int(rng.choice([0,2,4,7,9])))*2, t0 + j*bar/4, 1.4, .08, .008, .45)
        for delay, g in [(.33,.3),(.66,.15)]:
            k = int(delay*sr); L[k:] += L[:-k].copy()*g
        L = L[:int(sr*total)]; f = int(sr*1.5); L[:f] *= np.linspace(0,1,f); L[-f:] *= np.linspace(1,0,f)
        L *= .8/np.abs(L).max()
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            with wave.open(tmp.name, 'wb') as wf:
                wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes((L*32767).astype(np.int16).tobytes())
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp.name,'-b:a','56k',f'{ROOT}/music/track-{n}.mp3'], check=True)
        a = MAKERS[cover](np.random.default_rng(n*31), 500, 500, v)
        Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'{ROOT}/covers/cover-{n}.webp', quality=78)

if __name__ == '__main__':
    make_photos(); make_music()
