# Recorta joia de foto de produto com fundo branco liso e salva PNG transparente.
#
# Como funciona:
# 1. "Quase branco" = pixel a menos de LIMIAR do branco puro.
# 2. Fundo = quase branco ligado à borda da foto (flood fill). Antes do flood,
#    a parte sólida da peça é engordada um pouco para fechar frestas finas no
#    contorno (senão o fundo "vaza" para dentro de zircônias e brilhos).
# 3. Miolos fechados grandes e 100% brancos (dentro de pulseira, argola,
#    medalha vazada) também viram fundo. Brilhos pequenos continuam na peça.
# 4. Borda: o alpha de cada pixel da borda é estimado comparando com a cor
#    sólida mais próxima da peça, e a cor é limpa do branco (sem halo claro
#    quando a joia vai para fundo escuro).
#
# uso: python -I recortar_joia.py entrada.jpg saida.png [limiar=18] [fresta=0.006]
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ent, sai = sys.argv[1], sys.argv[2]
lim = float(sys.argv[3]) if len(sys.argv) > 3 else 18.0
fresta = float(sys.argv[4]) if len(sys.argv) > 4 else 0.006

im = Image.open(ent).convert("RGB")
rgb = np.asarray(im).astype(np.float32)
h, w = rgb.shape[:2]
dev = (255.0 - rgb).max(axis=2)          # 0 = branco puro
quase = dev < lim

# 2. flood fill à prova de vazamento
r = max(2, int(round(fresta * max(h, w))))
disco = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
solido_gordo = ndi.binary_dilation(~quase, structure=disco)
livre = quase & ~solido_gordo
lab, n = ndi.label(livre)
borda = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
borda = borda[borda > 0]
sementes = np.isin(lab, borda)

# 3. miolos fechados
ids = np.setdiff1d(np.arange(1, n + 1), borda)
if len(ids):
    tam = ndi.sum(livre, lab, ids)
    media = ndi.mean(dev, lab, ids)
    miolo = ids[(tam > 0.0015 * h * w) & (media < 3.5)]
    sementes |= np.isin(lab, miolo)

# devolve ao fundo a faixa perto da peça (crescimento só dentro do quase branco)
fundo = ndi.binary_dilation(sementes, iterations=r + 2, mask=quase)

peca = ~fundo
lab2, n2 = ndi.label(peca)
if n2:
    tam2 = ndi.sum(peca, lab2, index=np.arange(1, n2 + 1))
    manter = np.zeros(n2 + 1, bool)
    manter[1:] = tam2 >= max(30, 0.00002 * h * w)
    peca = manter[lab2]

# 4. borda com alpha estimado pela cor sólida vizinha
certo = ndi.binary_erosion(peca, iterations=2)
_, (iy, ix) = ndi.distance_transform_edt(~certo, return_indices=True)
F = rgb[iy, ix]
faixa = (peca | ndi.binary_dilation(peca, iterations=1)) & ~certo
num = (255.0 - rgb).sum(axis=2)
den = np.maximum((255.0 - F).sum(axis=2), 1.0)
a_faixa = np.clip(num / den, 0, 1)
# fora da peça, só antisserrilhado fraco
a_faixa = np.where(peca, a_faixa, a_faixa * 0.8)
A = np.where(certo, 1.0, np.where(faixa, a_faixa, 0.0))

a3 = np.maximum(A, 1e-3)[..., None]
limpa = np.clip((rgb - (1 - a3) * 255.0) / a3, 0, 255)
# onde o alpha é baixo a "limpeza" fica instável: puxa para a cor sólida vizinha
peso = np.clip((A - 0.15) / 0.5, 0, 1)[..., None]
cor_borda = limpa * peso + F * (1 - peso)
cor = np.where(certo[..., None], rgb, cor_borda)

out = np.dstack([cor, A * 255]).astype(np.uint8)
img = Image.fromarray(out, "RGBA")
bb = img.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
pad = 6
bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(w, bb[2] + pad), min(h, bb[3] + pad))
img = img.crop(bb)
img.save(sai, optimize=True)
print("ok", sai, img.size)
