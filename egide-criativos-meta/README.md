# Égide · criativos para Meta Ads

Quatro criativos feitos a partir do vídeo UGC do Colar Pentecostes (`fonte/ugc-colar-pentecostes.mp4`), para a loja [egidejoias.com.br](https://egidejoias.com.br).

Os textos de cada anúncio, o plano de teste e as fontes da pesquisa estão em [`TEXTOS-ANUNCIO.md`](TEXTOS-ANUNCIO.md).

## Vídeos prontos (`videos/`)

| Criativo | 9:16 (Reels e Stories) | 4:5 (Feed) | Capa |
|----------|------------------------|------------|------|
| 1 · UGC nativo | `m1-ugc-nativo-9x16.mp4` | `m1-ugc-nativo-4x5.mp4` | `m1-ugc-nativo-capa.jpg` |
| 2 · Oferta de Natal | `m2-oferta-natal-9x16.mp4` | `m2-oferta-natal-4x5.mp4` | `m2-oferta-natal-capa.jpg` |
| 3 · Híbrido UGC + vitrine | `m3-ugc-vitrine-9x16.mp4` | `m3-ugc-vitrine-4x5.mp4` | `m3-ugc-vitrine-capa.jpg` |
| 4 · Presente com significado | `m4-presente-com-significado-9x16.mp4` | `m4-presente-com-significado-4x5.mp4` | `m4-presente-com-significado-capa.jpg` |

- 9:16: 1080 × 1920. 4:5: 1080 × 1350. Ambos em 30 fps, H.264, com a voz original.
- O 4:5 é o recorte central do 9:16 (y = 285 a 1635), então nada do texto se perde no recorte.
- Títulos, legendas e botões ficam entre y = 300 e y = 1600, fora das faixas de cima (≈ 14%) e de baixo (≈ 17%) onde o Reels põe nome do perfil, legenda e botão. Só a linha pequena do aviso de IA fica em y ≈ 1610.
- O vídeo original tem 15 s; cada criativo termina com um cartão final de 1,5 a 1,9 s com a oferta e o site.

## O que tem em cada um

1. **UGC nativo:** zoom rápido no começo, adesivo "POV: você achou o presente de Natal perfeito 🕊️", legenda palavra por palavra no estilo CapCut, etiqueta "Colar Pentecostes · R$ 129,90" que segue o pingente quando ela mostra o colar, pílula com o site e cartão branco com o brinde.
2. **Oferta de Natal:** faixa vinho "Ganhe um brinco de brinde · acima de R$ 100 · até 25/12" (sai nos closes para não cobrir o rosto), cartão de preço preso ao pingente, selo "+ brinco de brinde", botão "Compre no site" e cartão final com cupom PRIMEIRA10, frete grátis e garantia.
3. **Híbrido:** gancho UGC, mergulho no pingente e vitrine de estúdio com a foto do produto, três detalhes com linhas douradas, "Símbolo do Espírito Santo", troca rápida por outras 3 joias ("+ de 40 joias de fé no site") e volta para a apresentadora no "Conheçam a Égide".
4. **Presente com significado:** fundo azul da marca, título "O presente de Natal que fala de fé", vídeo dentro do arco da logo (o enquadramento desce até o pingente nos closes), selos de confiança e cartão final com a caixinha Égide.

## Como mudar e gerar de novo

Quase tudo se muda em `config.js`: preço e nome do produto, texto da oferta, prazo, cupom, imagem do brinco de brinde, as joias da vitrine do M3 e o aviso de IA (`AVISO_IA`).

```bash
# na raiz do repositório
node egide-criativos-meta/render.cjs                         # os 4 criativos (9:16, 4:5 e capa)
node egide-criativos-meta/render.cjs oferta                  # só os que têm "oferta" no nome
node egide-criativos-meta/render.cjs --quadros 1,6.5,15.8 m3 # só imagens de conferência em videos/quadros
```

Precisa de Node.js, Playwright (Chromium) e ffmpeg. Na primeira vez, o script extrai os quadros do vídeo original para `quadros-fonte/` (fica fora do git).

Para ver um criativo no navegador, sirva a raiz do repositório (por exemplo `npx serve .`) e abra `egide-criativos-meta/criativo.html?criativo=m2-oferta-natal`. Com `&t=9` ele mostra um quadro parado.

## Arquivos

- `criativo.html`, `criativos.js`, `estilo.css`: o motor e os 4 modelos.
- `config.js`: textos, preços e oferta.
- `dados-video.js`: as palavras faladas com o tempo de cada uma (transcrição com Whisper) e a posição do pingente quadro a quadro (rastreamento com OpenCV).
- `render.cjs`: gera os MP4.
- Joias, logo e fontes vêm de `../egide-sorteio-natal/assets/`.
