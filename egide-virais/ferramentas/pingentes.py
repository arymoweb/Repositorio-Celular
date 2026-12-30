# Recorta só o pingente (sem a corrente) dos PNGs recortados, para a grade do "ache a diferente".
#   python3 ferramentas/pingentes.py
import os
from PIL import Image, ImageOps

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = os.path.join(AQUI, 'assets', 'joias')

def pingente(nome, saida, fracao=0.10):
    im = Image.open(os.path.join(J, nome)).convert('RGBA')
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    w, h = im.size
    cont = [sum(1 for x in range(0, w, 2) if a.getpixel((x, y))) for y in range(h)]
    lim = fracao * w / 2
    # a corrente só existe acima do pingente: o pingente começa na primeira linha larga
    y0 = next(y for y, c in enumerate(cont) if c > lim) - int(0.02 * h)
    y1 = a.getbbox()[3]
    caixa = a.crop((0, y0, w, y1)).getbbox()
    x0, _, x1, _ = caixa
    p = int(0.04 * max(x1 - x0, y1 - y0))
    out = im.crop((max(0, x0 - p), max(0, y0 - p), min(w, x1 + p), min(h, y1 + p)))
    out.save(os.path.join(J, saida))
    print(saida, out.size)

def metade(nome, saida, lado=0):
    im = Image.open(os.path.join(J, nome)).convert('RGBA')
    w, h = im.size
    half = im.crop((0, 0, w // 2, h) if lado == 0 else (w // 2, 0, w, h))
    half = half.crop(half.getbbox())
    half.save(os.path.join(J, saida))
    print(saida, half.size)

pingente('colar-fe-cravejado-zirconia.png', 'pingente-fe.png')
pingente('colar-espirito-santo-asas-abertas.png', 'pingente-pomba.png')
metade('brinco-nossa-senhora-zirconias-azuis-prata-925.png', 'brinco-manto-um.png')

def manual(nome, saida, y0f):
    # para colares em que a corrente encosta no pingente: corta a partir de uma altura escolhida
    im = Image.open(os.path.join(J, nome)).convert('RGBA')
    w, h = im.size
    reg = im.crop((0, int(y0f * h), w, h))
    reg = reg.crop(reg.getbbox())
    reg.save(os.path.join(J, saida))
    print(saida, reg.size)

manual('colar-crucifixo-prata-925-70cm.png', 'pingente-crucifixo.png', 0.235)
manual('colar-ponto-de-luz-prata-925.png', 'pingente-ponto-de-luz.png', 0.69)
manual('colar-medalha-sao-miguel-arcanjo.png', 'pingente-sao-miguel.png', 0.445)
manual('colar-cruz-cravejada-prata-925.png', 'pingente-cruz-radiante.png', 0.41)
