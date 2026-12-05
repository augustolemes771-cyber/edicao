# Aparência cansada sem envelhecer: só olheiras/olhos + tom da pele, sem mexer na geometria do rosto.
import sys, numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
ent, sai, k = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
im = Image.open(ent).convert('RGB'); W, H = im.size
olhos = [(281, 560), (580, 536)]; boca = [(327, 837), (597, 814)]
a = np.asarray(im).astype(np.float32) / 255
def masc(elips, blur):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for (cx, cy, rx, ry, v) in elips: d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=v)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)[..., None] / 255
# olheiras: faixa embaixo de cada olho, mais forte no canto interno
el = []
for i, (x, y) in enumerate(olhos):
    inner = 1 if i == 0 else -1
    el += [(x + inner * 8, y + 40, 80, 30, 200), (x + inner * 45, y + 28, 30, 24, 230)]
mo = masc(el, 22)
tinta = np.array([0.80, 0.73, 0.76])  # marrom-arroxeado
a = a * (1 - mo * k) + a * tinta * mo * k
# pálpebras: leve sombra em cima (olho pesado) e vermelho fino nas bordas
mp = masc([(x, y - 22, 70, 22, 255) for x, y in olhos], 12)
a = a * (1 - 0.18 * k * mp)
mr = masc([(x, y + 8, 60, 13, 200) for x, y in olhos], 6)
a[..., 1:] *= (1 - 0.06 * k * mr); a[..., 0] *= (1 + 0.02 * k * mr[..., 0])
# lábios sem cor
ml = masc([((boca[0][0] + boca[1][0]) / 2, (boca[0][1] + boca[1][1]) / 2 + 44, 135, 34, 255)], 12)
g = a.mean(axis=2, keepdims=True); a = a * (1 - 0.25 * k * ml) + g * 0.25 * k * ml
im2 = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
# tom geral: opaca, sem viço, levemente pálida/fria
im2 = ImageEnhance.Color(im2).enhance(1 - 0.13 * k)
im2 = ImageEnhance.Contrast(im2).enhance(1 - 0.06 * k)
im2 = ImageEnhance.Brightness(im2).enhance(1 - 0.04 * k)
b = np.asarray(im2).astype(np.float32); b[..., 0] *= (1 - 0.01 * k)
Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(sai, quality=95)
print('ok', sai)
