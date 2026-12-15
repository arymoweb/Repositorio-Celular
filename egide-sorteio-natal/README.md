# Vídeos de Natal · Égide Joias de Fé

Vídeos verticais (1080 × 1920, 9:16) para Reels, Stories e anúncios do Instagram, no estilo do site [egidejoias.com.br](https://egidejoias.com.br): azul-marinho, creme e dourado, fontes Cormorant e Jost, e a joia dentro de um arco com o formato da logo.

## Vídeos prontos (`videos/`)

| Arquivo | Conteúdo | Duração |
|---|---|---|
| `sorteio-natal-colar-pentecostes.mp4` | Sorteio de Natal · prêmio: Colar Pentecostes | 19,6 s |
| `sorteio-natal-colar-sao-miguel.mp4` | Sorteio de Natal · prêmio: Colar São Miguel Arcanjo | 19,6 s |
| `sorteio-natal-colar-ponto-de-luz.mp4` | Sorteio de Natal · prêmio: Colar Ponto de Luz (prata 925) | 19,6 s |
| `brinde-brinco-inauguracao.mp4` | Compras acima de R$ 100 ganham um brinco de brinde | 16 s |

Cada vídeo tem uma `*-capa.jpg` para usar como capa do Reels. As legendas estão em [LEGENDAS.md](LEGENDAS.md).

**Roteiro do vídeo do sorteio**
1. Gancho: "Sorteio de Natal" + a joia girando de leve no arco, com nome, material e valor.
2. Confiança: logo da Égide, "uma marca de joias nascendo agora", garantia de 2 anos, ouro 24k e prata 925, antialérgicas.
3. Como participar: (1) siga o perfil, (2) marque 5 amigas nos comentários; data do resultado e aviso contra perfis falsos.
4. Brinde: compras acima de R$ 100 no site ganham um brinco, só até o Natal, com o endereço do site.

**Roteiro do vídeo do brinde**
1. "Presente em dobro": a regra do brinde e o brinco.
2. Vitrine: 6 joias acima de R$ 100 vão trocando no arco, com nome e preço, e aparece o "+ brinde".
3. Confiança e chamada: caixinha Égide, garantia, envio em 1 dia útil e o endereço do site.

## Como trocar a joia, o @ ou a data

Tudo fica no [`config.js`](config.js):

- `PERFIL`: o @ do Instagram.
- `RESULTADO`: a data do resultado.
- `VIDEOS`: a lista de vídeos. Para trocar o prêmio, troque o `premio` pelo id de outra joia de `JOIAS`.
- `BRINCO_BRINDE`: o brinco que aparece como brinde.

Para usar uma joia que ainda não está na pasta `assets/joias/`:

```bash
# 1. recorte a foto do produto (fundo branco liso) em PNG transparente
python3 -I egide-sorteio-natal/ferramentas/recortar_joia.py foto-do-produto.jpg egide-sorteio-natal/assets/joias/<id>.png
# 2. cadastre <id> em JOIAS no config.js (nome, detalhe, preço; corrente: true se for colar)
```

## Como gerar os vídeos de novo

Precisa de Node.js, Playwright (Chromium) e ffmpeg.

```bash
node egide-sorteio-natal/render.cjs                      # todos
node egide-sorteio-natal/render.cjs brinde               # só os que têm "brinde" no nome
node egide-sorteio-natal/render.cjs --quadros 2,6,12 sorteio   # só imagens de conferência
```

Para ver a animação no navegador, sirva a pasta (`npx serve egide-sorteio-natal`) e abra `video.html?video=sorteio-natal-colar-pentecostes`. Com `&t=6` ela para no segundo 6.

## Estrutura

```
egide-sorteio-natal/
├── config.js        ← @, data, joias e lista de vídeos
├── video.html       ← página do vídeo (1080 × 1920)
├── estilo.css       ← cores, fontes, arco, cartões, botão
├── motor.js         ← cenas e animações (cada quadro é calculado pelo tempo)
├── render.cjs       ← grava os MP4 quadro a quadro (Playwright + ffmpeg)
├── ferramentas/recortar_joia.py  ← recorta joia de foto com fundo branco
├── assets/joias/    ← joias recortadas (PNG transparente), tiradas das fotos do site
├── assets/marca/    ← logo (original e versão clara), ícone e foto da caixinha
├── assets/fontes/   ← Cormorant e Jost (SIL Open Font License)
└── videos/          ← MP4 prontos e capas
```

As fotos das joias, a logo e a foto da caixinha são da própria loja (egidejoias.com.br).
