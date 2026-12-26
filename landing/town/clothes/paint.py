"""Paints the clothes only the landing page uses, on the 585 x 559 shirt and pants template.

Run: python3 paint.py ../../public/town (needs pillow and numpy)
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = sys.argv[1]
S = 2
SIZE = (585 * S, 559 * S)
RNG = np.random.default_rng(11)
# Each face of the template: x, y, width, height.
TORSO = {'right': (165, 74, 64, 128), 'front': (231, 74, 128, 128), 'left': (361, 74, 64, 128), 'back': (427, 74, 128, 128), 'top': (231, 8, 128, 64), 'bottom': (231, 204, 128, 64)}
RIGHT = {'inner': (19, 355, 64, 128), 'back': (85, 355, 64, 128), 'outer': (151, 355, 64, 128), 'front': (217, 355, 64, 128), 'top': (217, 289, 64, 64), 'bottom': (217, 485, 64, 64)}
LEFT = {'front': (308, 355, 64, 128), 'outer': (374, 355, 64, 128), 'back': (440, 355, 64, 128), 'inner': (506, 355, 64, 128), 'top': (308, 289, 64, 64), 'bottom': (308, 485, 64, 64)}


def rgb(color):
    return tuple(int(color[i:i + 2], 16) for i in (1, 3, 5))


class Garment:
    def __init__(self):
        self.image = Image.new('RGBA', SIZE)

    def cloth(self, box, color, weave='plain', folds=5):
        """One piece of cloth, with a weave, soft folds and darker edges."""
        x, y, w, h = [int(v * S) for v in box]
        yy, xx = np.mgrid[0:h, 0:w]
        light = RNG.normal(0, .022, (h, w))
        if weave == 'denim':
            light += .06 * np.sin((xx + yy) * 1.6) + np.asarray(Image.fromarray((RNG.random((h // 9 + 2, w // 3 + 2)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC)) / 255 * .14 - .07
        if weave == 'twill':
            light += .025 * np.sin((xx - yy) * 1.2)
        crease = Image.new('L', (w, h), 128)
        pen = ImageDraw.Draw(crease)
        for _ in range(folds):
            cx, cy, reach = RNG.uniform(0, w), RNG.uniform(0, h), RNG.uniform(.18, .42) * min(w, h)
            angle = RNG.choice([-1, 1]) * RNG.uniform(.3, .8)
            dx, dy = np.cos(angle) * reach, np.sin(angle) * reach
            pen.line([(cx - dx, cy - dy), (cx, cy + 5), (cx + dx, cy + dy)], fill=52, width=6)
            pen.line([(cx - dx, cy - dy + 7), (cx, cy + 12), (cx + dx, cy + dy + 7)], fill=190, width=5)
        light += (np.asarray(crease.filter(ImageFilter.GaussianBlur(4))) / 255. - .5) * .62
        edge = np.minimum(np.minimum(xx, w - 1 - xx) / (w * .16), 1)
        light += (edge - 1) * .13 + (.5 - yy / h) * .07
        pixels = np.clip(np.array(rgb(color)) * (1 + light[..., None]), 0, 255).astype('uint8')
        self.image.paste(Image.fromarray(pixels).convert('RGBA'), (x, y))

    def pen(self, draw, blur=0.):
        layer = Image.new('RGBA', SIZE)
        draw(ImageDraw.Draw(layer))
        self.image.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)) if blur else layer)

    def line(self, points, color, width=2., dash=0):
        points = [(x * S, y * S) for x, y in points]

        def draw(pen):
            if not dash:
                pen.line(points, fill=color, width=int(width * S), joint='curve')
                return
            for (x0, y0), (x1, y1) in zip(points, points[1:]):
                length = max(1, np.hypot(x1 - x0, y1 - y0))
                for start in np.arange(0, length, dash * S * 2):
                    a, b = start / length, min(1, (start + dash * S) / length)
                    pen.line([(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a), (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b)], fill=color, width=int(width * S))
        self.pen(draw)

    def shape(self, points, color, blur=0.):
        self.pen(lambda pen: pen.polygon([(x * S, y * S) for x, y in points], fill=color), blur)

    def dot(self, x, y, radius, color):
        self.pen(lambda pen: pen.ellipse([(x - radius) * S, (y - radius) * S, (x + radius) * S, (y + radius) * S], fill=color))

    def save(self, name):
        self.image.save(f'{OUT}/{name}.webp', quality=88, method=6)


def legs(garment, color, weave, shoe, sole, shoe_height=17):
    for leg in (RIGHT, LEFT):
        for name, (x, y, w, h) in leg.items():
            if name == 'bottom':
                garment.cloth((x, y, w, h), sole, folds=0)
                continue
            garment.cloth((x, y, w, h), color, weave, folds=2 if name == 'top' else 5)
            if name == 'top':
                continue
            floor = y + h
            garment.cloth((x, floor - shoe_height, w, shoe_height), shoe, folds=0)
            garment.cloth((x, floor - 4.5, w, 4.5), sole, folds=0)
            garment.shape([(x, floor - shoe_height - 3), (x + w, floor - shoe_height - 3), (x + w, floor - shoe_height + 2), (x, floor - shoe_height + 2)], (0, 0, 0, 110), 2.5)


def jeans():
    g = Garment()
    legs(g, '#33507f', 'denim', '#f0ece4', '#c9c2b6')
    thread = (226, 164, 78, 255)
    for leg, side in ((RIGHT, 1), (LEFT, -1)):
        x, y, w, h = leg['outer']
        g.line([(x + w / 2, y), (x + w / 2, y + h - 18)], (24, 38, 66, 200), 1.2)
        g.line([(x + w / 2 + 2.5, y), (x + w / 2 + 2.5, y + h - 18)], thread, .7, 2.2)
        x, y, w, h = leg['front']
        outer, inner = (x, x + w) if side == 1 else (x + w, x)
        pocket = [(outer + side * (30 - 28 * (t ** 2)), y + 24 * t) for t in np.linspace(0, 1, 12)]
        g.line(pocket, (24, 38, 66, 220), 1.4)
        g.line([(px + side * 2.4, py + 1) for px, py in pocket], thread, .7, 2.2)
        g.shape([(x + 16, y + 58), (x + w - 16, y + 58), (x + w - 20, y + 88), (x + 20, y + 88)], (170, 196, 232, 70), 9)
        for name in ('front', 'back', 'outer', 'inner'):
            x, y, w, h = leg[name]
            g.line([(x, y + h - 25), (x + w, y + h - 25)], thread, .7, 2.2)
            g.line([(x, y + h - 10), (x + w, y + h - 10)], (204, 64, 52, 255), 1.6)
        x, y, w, h = leg['back']
        g.line([(x + 14, y + 8), (x + 50, y + 8), (x + 50, y + 38), (x + 32, y + 46), (x + 14, y + 38), (x + 14, y + 8)], thread, .8, 2.2)
    g.save('jeans')


def slacks(name, color, shoe='#1b1a20', sole='#0e0e12', extra=None):
    g = Garment()
    legs(g, color, 'twill', shoe, sole)
    for leg in (RIGHT, LEFT):
        for face in ('front', 'back'):
            x, y, w, h = leg[face]
            g.line([(x + w / 2, y), (x + w / 2, y + h - 20)], (0, 0, 0, 80), 1)
            g.line([(x + w / 2 + 1.2, y), (x + w / 2 + 1.2, y + h - 20)], (255, 255, 255, 34), .8)
    if extra:
        extra(g)
    g.save(name)


def coat_tails(g):
    for leg in (RIGHT, LEFT):
        for name, (x, y, w, h) in leg.items():
            if name == 'bottom':
                continue
            drop = h if name == 'top' else 38
            g.cloth((x, y, w, drop), '#225c43', 'twill', 2)
            if name != 'top':
                g.line([(x, y + drop - 1), (x + w, y + drop - 1)], (214, 170, 82, 255), 1.6)
                g.shape([(x, y + drop), (x + w, y + drop), (x + w, y + drop + 5), (x, y + drop + 5)], (0, 0, 0, 120), 2.5)


def apron_skirt(g):
    for leg in (RIGHT, LEFT):
        x, y, w, h = leg['front']
        g.cloth((x, y, w, 58), '#e6d9bd', 'twill', 4)
        g.line([(x, y + 55), (x + w, y + 55)], (150, 128, 92, 255), .8, 2.5)
        g.shape([(x, y + 58), (x + w, y + 58), (x + w, y + 64), (x, y + 64)], (0, 0, 0, 120), 2.5)


def workJacket():
    """The teacher's rust corduroy jacket over a striped top."""
    g = Garment()
    rust, dark = '#b9603c', (84, 36, 22, 230)
    thread = (242, 196, 140, 255)

    def ribs(box):
        x, y, w, h = box
        for at in np.arange(x + 1.5, x + w, 3.2):
            g.line([(at, y), (at, y + h)], (70, 26, 14, 62), .9)
            g.line([(at + 1.3, y), (at + 1.3, y + h)], (255, 214, 170, 40), .8)
    for name, box in TORSO.items():
        g.cloth(box, rust, folds=5)
        ribs(box)
    x, y, w, h = TORSO['front']
    mid = x + w / 2
    top = [(mid - 21, y), (mid + 21, y), (mid + 9, y + h), (mid - 9, y + h)]
    g.shape([(px + (4 if px > mid else -4), py) for px, py in top], (30, 8, 4, 150), 3)
    g.shape(top, (246, 238, 224, 255))
    for at in np.arange(y + 6, y + h, 10):
        half = 21 - 12 * (at - y) / h
        g.line([(mid - half, at), (mid + half, at)], (45, 98, 116, 255), 3.4)
    for side in (-1, 1):
        g.shape([(mid + side * 16, y), (mid + side * 40, y), (mid + side * 37, y + 24), (mid + side * 17, y + 36)], (104, 44, 26, 255))
        g.line([(mid + side * 39, y + 2), (mid + side * 36, y + 22), (mid + side * 18, y + 33)], thread, .8, 2.2)
        pocket = [(mid + side * 24, y + 52), (mid + side * 52, y + 52), (mid + side * 52, y + 76), (mid + side * 38, y + 82), (mid + side * 24, y + 76), (mid + side * 24, y + 52)]
        g.line(pocket, dark, 1.6)
        g.line([(mid + side * 24, y + 60), (mid + side * 52, y + 60)], thread, .8, 2.2)
        g.dot(mid + side * 38, y + 64, 1.9, (240, 208, 140, 255))
    for at in (46, 68, 90, 112):
        g.dot(mid + 17 - at * .06, y + at, 2.3, (240, 208, 140, 255))
    for name in ('front', 'back', 'left', 'right'):
        x, y, w, h = TORSO[name]
        if name != 'front':
            g.line([(x, y + h - 11), (x + w, y + h - 11)], dark, 1.4)
    x, y, w, h = TORSO['back']
    g.line([(x, y + 30), (x + w / 2, y + 38), (x + w, y + 30)], dark, 1.4)
    x, y, w, h = TORSO['top']
    g.pen(lambda pen: pen.ellipse([(x + 40) * S, (y + 16) * S, (x + 88) * S, (y + 64) * S], fill=(246, 238, 224, 255)))
    for arm in (RIGHT, LEFT):
        for name, (x, y, w, h) in arm.items():
            if name == 'bottom':
                continue
            drop = h if name == 'top' else 108
            g.cloth((x, y, w, drop), rust, folds=5)
            ribs((x, y, w, drop))
            if name != 'top':
                g.cloth((x, y + drop - 13, w, 13), '#8d4428', folds=0)
                g.line([(x, y + drop - 14), (x + w, y + drop - 14)], dark, 1.2)
                g.line([(x, y + drop - 10), (x + w, y + drop - 10)], thread, .8, 2.2)
    g.save('jacket')


jeans()
slacks('slacks', '#3a3c49')
slacks('coatLegs', '#34343f', extra=coat_tails)
slacks('apronLegs', '#54483f', '#33261f', '#1d1511', apron_skirt)
workJacket()
