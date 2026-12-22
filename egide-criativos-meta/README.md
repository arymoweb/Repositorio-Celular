# Égide · criativos para Meta Ads

Quatro criativos feitos a partir do vídeo UGC do Colar Pentecostes (`fonte/ugc-colar-pentecostes.mp4`), para a loja [egidejoias.com.br](https://egidejoias.com.br).

Os textos de cada anúncio, o plano de teste e as fontes da pesquisa estão em [`TEXTOS-ANUNCIO.md`](TEXTOS-ANUNCIO.md).

## Vídeos prontos (`videos/`)

| Criativo | 9:16 (Reels e Stories) | 4:5 (Feed) | Capa |
|----------|------------------------|------------|------|
| 1 · Produto em destaque | `m1-produto-em-destaque-9x16.mp4` | `m1-produto-em-destaque-4x5.mp4` | `m1-produto-em-destaque-capa.jpg` |
| 2 · Oferta de Natal | `m2-oferta-natal-9x16.mp4` | `m2-oferta-natal-4x5.mp4` | `m2-oferta-natal-capa.jpg` |
| 3 · Detalhes da joia | `m3-detalhes-da-joia-9x16.mp4` | `m3-detalhes-da-joia-4x5.mp4` | `m3-detalhes-da-joia-capa.jpg` |
| 4 · Presente com significado | `m4-presente-com-significado-9x16.mp4` | `m4-presente-com-significado-4x5.mp4` | `m4-presente-com-significado-capa.jpg` |

- 9:16: 1080 × 1920. 4:5: 1080 × 1350. Ambos com 15 s, 30 fps, H.264 e a voz original.
- **A apresentadora fica sempre inteira, em tela cheia.** Não há moldura, tela dividida nem cartão final por cima dela: cada modelo muda só as animações sobrepostas. Os closes no colar são do próprio vídeo original.
- O 4:5 é renderizado à parte, com posições próprias: a janela começa em y = 180 do quadro 9:16 para não cortar a cabeça.
- No 9:16, títulos ficam a partir de y = 284 (fora dos 14% de cima). A legenda fica em y ≈ 1290 e o cartão de compra termina em y ≈ 1540, logo abaixo da mão dela, que aponta para ele no "o link tá aqui".

## O que tem em cada um

1. **Produto em destaque:** gancho "POV: você achou o presente perfeito", etiqueta de vidro com foto, nome e preço que segue o pingente nos closes (com ponto e fio), legenda palavra a palavra e cartão "Comprar" no fim.
2. **Oferta de Natal:** faixa vinho "Brinco de brinde acima de R$ 100 · só até 25/12" no começo e no fim, cartão de preço preso ao pingente com a pílula "+ brinco de brinde" e cartão final com o cupom PRIMEIRA10.
3. **Detalhes da joia:** gancho "Cada detalhe tem um significado", três rótulos com fio dourado presos à joia ("Banho de ouro 24k", "Zircônias cravejadas", "Pomba do Espírito Santo") e cartão final com 4 joias do site e "Ver todas".
4. **Presente com significado:** gancho "O presente de Natal que fala de fé", 4 selos (ouro 24k, garantia de 2 anos, antialérgica, caixinha de presente) e cartão final com a foto da caixinha Égide.

## Como mudar e gerar de novo

Quase tudo se muda em `config.js`: preço e nome do produto, texto da oferta, prazo, cupom, legenda e uma linha opcional de aviso no rodapé (`AVISO_IA`, hoje vazia).

```bash
# na raiz do repositório
node egide-criativos-meta/render.cjs                         # os 4 criativos (9:16, 4:5 e capa)
node egide-criativos-meta/render.cjs oferta                  # só os que têm "oferta" no nome
node egide-criativos-meta/render.cjs --quadros 1,6.5,14 m3   # só imagens de conferência em videos/quadros (--45 para o 4:5)
```

Precisa de Node.js, Playwright (Chromium) e ffmpeg. Na primeira vez, o script extrai os quadros do vídeo original para `quadros-fonte/` (fica fora do git).

Para ver um criativo no navegador, sirva a raiz do repositório (por exemplo `npx serve .`) e abra `egide-criativos-meta/criativo.html?criativo=m2-oferta-natal`. Com `&t=9` ele mostra um quadro parado e com `&formato=4x5` mostra o Feed.

## Arquivos

- `criativo.html`, `criativos.js`, `estilo.css`: o motor e os 4 modelos.
- `config.js`: textos, preços e oferta.
- `dados-video.js`: as palavras faladas com o tempo de cada uma (transcrição com Whisper) e a posição do pingente quadro a quadro (rastreamento com OpenCV).
- `render.cjs`: gera os MP4.
- `assets/miniaturas/`: os pingentes recortados que aparecem nas etiquetas e cartões.
- Fontes e a foto da caixinha vêm de `../egide-sorteio-natal/assets/`; a logo vem de `../egide-marca/`.
