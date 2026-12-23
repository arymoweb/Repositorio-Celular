# Égide · posts de venda (carrossel, Ano Novo e Nossa Senhora Aparecida)

Artes prontas para postar, feitas com as fotos reais das joias da egidejoias.com.br, nas cores e fontes da marca. Os preços são os do site em 23/12/2026.

| Arquivo (`png/`) | Formato | O que é |
|------------------|---------|---------|
| `carrossel-01.png` … `carrossel-06.png` | Feed 4:5 (1080×1350) | Carrossel "Qual delas é a sua?": capa com 4 joias numeradas, 1 slide por joia com preço e slide final com benefícios e chamada |
| `ano-novo-feed.png` | Feed 4:5 (1080×1350) | "Comece 2027 com fé." com o Colar Fé que Brilha |
| `ano-novo-stories.png` | Stories 9:16 (1080×1920) | Mesma arte para Stories |
| `aparecida-feed.png` | Feed 4:5 (1080×1350) | Venda do Brinco Manto de Maria (Nossa Senhora Aparecida, zircônias azuis) |
| `aparecida-stories.png` | Stories 9:16 (1080×1920) | Mesma arte para Stories |

Nos Stories, os textos ficam fora das faixas de cima e de baixo, onde o Instagram coloca o perfil e a caixa de resposta. O link do site entra como figurinha de link.

## Legendas

### Carrossel "Qual delas é a sua?"

```
Qual delas é a sua? 💛

1. Colar Fé que Brilha · R$ 129,90
2. Colar Contas de Fé · R$ 99,90
3. Pulseira Estrela Guia · R$ 119,90
4. Brinco Manto de Maria · R$ 139,90

Comenta o número da sua favorita 👇

Joias antialérgicas, com garantia de 2 anos e envio em até 1 dia útil.
Frete grátis nas compras acima de R$ 250.

🛒 egidejoias.com.br (link na bio)

#joiasdefe #joiasreligiosas #semijoias #prata925 #nossasenhora #espiritosanto #presentecatolico #egidejoias
```

Responda cada comentário com o link da joia escolhida. Os comentários aumentam o alcance do post.

### Ano Novo

```
Comece 2027 com fé. ✨

Para a virada de branco, um brilho que diz o que você carrega no coração:
o Colar Fé que Brilha, com as letras cravejadas de zircônias e banho de ouro 24k.

R$ 129,90 · egidejoias.com.br (link na bio)

Que 2027 seja de fé, saúde e muitas bênçãos para você e sua família. Feliz Ano Novo! 🙏

#feliz2027 #anonovo #reveillon #joiasdefe #colarfe #semijoias #banhodeouro #egidejoias
```

Atenção ao prazo: o envio sai em até 1 dia útil, mas a entrega depende do frete. Só escreva "chega antes da virada" se tiver certeza do prazo para a cidade da cliente.

### Nossa Senhora Aparecida (Brinco Manto de Maria)

```
Sob o manto de Nossa Senhora, todos os dias. 💙

Brinco Manto de Maria: a silhueta de Nossa Senhora Aparecida em prata 925,
com o manto cravejado de zircônias azuis.

✔ Prata 925 antialérgica
✔ Fecho de tarraxa
✔ Garantia de 2 anos
✔ Envio em até 1 dia útil

R$ 139,90 · egidejoias.com.br (link na bio)

Nossa Senhora Aparecida, rogai por nós. 🙏

#nossasenhoraaparecida #aparecida #brincoprata925 #prata925 #joiasdefe #joiasreligiosas #presentecatolico #egidejoias
```

## Como mudar e gerar de novo

Tudo fica em `artes.html`: textos, preços, fotos e posições. Cada arte é uma `<section class="arte" id="...">`.

```bash
cd egide-posts
node render.cjs              # gera todas em png/
node render.cjs aparecida    # gera só as que têm "aparecida" no nome
```

Para trocar uma joia, coloque a foto em `assets/fotos/` e troque o `src` da imagem na arte. As fotos de produto em fundo branco ficam bonitas nos fundos creme, porque o branco some no creme.

## Origem das fotos

Fotos das joias e da modelo: da própria loja, em egidejoias.com.br. Logos: pasta `../egide-marca`.
