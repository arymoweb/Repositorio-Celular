# Imagens

## Prontas nesta pasta (`ilustracoes/`)

Desenhadas para este produto, no mesmo traço da capa. Servem para a página, para o vídeo e para as redes.

| Arquivo | Cena |
|---|---|
| `dor-0-madrugada.png` | Ela acordada de madrugada (16:9, serve de capa do vídeo) |
| `dor-1-cartela.png` | Contando os comprimidos |
| `dor-2-gaveta.png` | Receita perdida na gaveta |
| `dor-3-irmao.png` | Mensagens do irmão que não sabe os horários |
| `dor-4-emergencia.png` | Pronto-socorro, alergia em branco |
| `dor-5-consulta.png` | Consulta sem nenhuma pergunta anotada |
| `resolucao-1-doses.png` | Controle semanal preenchido |
| `resolucao-2-geladeira.png` | Ficha de emergência na geladeira, com ímã |
| `resolucao-3-irmao.png` | Página do substituto preenchida |
| `resolucao-4-consulta.png` | Consulta com perguntas marcadas |
| `produto-leque.png` | Capa e fichas em leque |

Os nomes, telefones e remédios das fichas são fictícios.

## Fotos realistas geradas por IA (as que estão na página)

Geradas no Higgsfield, modelo Soul Cinema. Os originais em 2048 px estão no histórico da conta; aqui ficam versões de 1600 px, prontas para uso.

| Arquivo | Cena | Ajuste feito |
|---|---|---|
| `hero.jpg` | Filha acordada de madrugada | clareada |
| `dor-1.jpg` | Mãos contando a cartela | clareada |
| `dor-2.jpg` | Gaveta bagunçada | clareada |
| `dor-3.jpg` | Irmão sem saber qual é o remédio | clareada |
| `dor-4.jpg` | Hospital, sem saber responder a alergia | letras falsas dos cartazes apagadas |
| `dor-5.jpg` | Branco na consulta | letras falsas do quadro apagadas |
| `resolucao-1.jpg` | Filha sorrindo com a pasta, mãe ao fundo | fichas reais do produto aplicadas na pasta |
| `resolucao-3.jpg` | Irmão seguindo a ficha com calma | nenhum |

Para trocar uma foto, salve a nova com o mesmo nome e rode `node cuidando-em-casa/pagina-de-vendas/montar.cjs`. Se apagar a foto, a página volta a usar a ilustração. Troque as cinco cenas de dor juntas, para não misturar foto com desenho.

O rosto da filha muda um pouco de uma foto para outra. Para ter sempre a mesma pessoa no vídeo, treine um personagem no Higgsfield antes de gerar as cenas.

## Prompts usados (em inglês, para refazer ou variar)

**Filha, base do rosto:** Photorealistic cinematic still. A Brazilian woman, 45 years old, light brown skin, shoulder-length dark wavy hair with a few grey strands, no makeup, tired eyes, simple faded cotton t-shirt. She sits on the edge of her bed in the middle of the night, awake and worried, one hand on her chest. Dim warm bedside lamp, deep blue moonlight, modest Brazilian bedroom. Natural skin texture, 35mm. No text, no letters, no watermark.

**Gaveta:** Photorealistic close-up from above of an open wooden kitchen drawer, messy and overfull: crumpled folded papers, loose blister packs, small plain unlabelled white medicine boxes, reading glasses, rubber bands, an old pen. Dim evening light, documentary style, 35mm. All papers and boxes blank. No text, no logos.

**Hospital:** Wide photorealistic documentary still inside a hospital emergency reception, bright cool white fluorescent light, pale walls. A Brazilian woman, 45 years old, light brown skin, shoulder-length dark wavy hair with a few grey strands, plain t-shirt, stands at the reception counter looking lost and worried, searching inside her open handbag. A nurse in light blue scrubs holds a pen and a clipboard, waiting for her answer. In the background her elderly mother with white hair sits in a wheelchair. Medium wide shot, 35mm. No text, no signs.

**Consulta:** Wide photorealistic documentary still inside a doctor's office in daylight, white walls, plain desk with a stethoscope. The same description of the woman, beside her elderly mother with white hair. She looks up with a blank embarrassed expression, one hand touching her chin, an empty notepad in front of her. The doctor is seen from behind, out of focus. 35mm. No text.

**Irmão confuso:** Photorealistic documentary still in a modest Brazilian kitchen in the evening, warm ceiling lamp. A Brazilian man, 42 years old, brown skin, short dark beard, plain t-shirt, at the counter confused, scratching his head, looking down at three completely blank white boxes and two silver blister packs, a smartphone next to them. His elderly mother waits at the table behind. 35mm. No text.

**Filha com a pasta:** Bright warm photorealistic still, morning sunlight. A happy smiling Brazilian woman, 45 years old, same description, soft sage green blouse, at a wooden kitchen table with an open dark green binder full of white sheets, both hands resting on it. Her elderly mother by the sunny window with a coffee cup. Cream walls, soft green cabinets, potted plant. 35mm, high-key natural light. No text.

**Irmão tranquilo:** A Brazilian man, 42 years old, brown skin, short dark beard, calmly reading a sheet on a clipboard in a bright modest kitchen, holding a glass of water, his elderly mother smiling at the table. Morning light, cream and soft green tones, 35mm. Blank table grid, no readable text.
