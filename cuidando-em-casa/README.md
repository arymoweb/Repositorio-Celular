# Cuidando em Casa

Organizador em PDF para quem cuida de pai ou mãe em casa, com página de vendas, imagens e roteiro do vídeo.

| O que é | Onde está |
|---|---|
| **O produto** (PDF A4, 15 páginas) | [`Cuidando-em-Casa-Organizador.pdf`](Cuidando-em-Casa-Organizador.pdf) |
| **Página de vendas** (arquivo único) | [`pagina-de-vendas/index.html`](pagina-de-vendas/index.html) |
| **Roteiro do vídeo e legendas** | [`video/`](video) |
| **Imagens e prompts** | [`imagens/PROMPTS.md`](imagens/PROMPTS.md) |

## Antes de vender

Abra `pagina-de-vendas/fonte.html`, procure por `CONFIGURE AQUI` e preencha:

1. `CHECKOUT_URL`: link de compra da Cakto. Sem ele, os botões só mostram um aviso.
2. `VENDEDOR` e `CONTATO_EMAIL`: seu nome ou empresa com CPF/CNPJ e o e-mail de atendimento. O Decreto 7.962/2013 exige essa identificação em loja virtual.
3. `VIDEO_URL`: link do vídeo, quando estiver pronto. Vazio, aparece a ilustração.
4. `INSTAGRAM`: só depois de criar a conta.

Depois rode `node cuidando-em-casa/pagina-de-vendas/montar.cjs` e publique o `index.html` gerado. Com pressa, dá para editar as mesmas linhas direto no `index.html`, mas a próxima montagem apaga essa edição.

Confira também o preço "de R$ 67": pelo Código de Defesa do Consumidor, o preço riscado precisa ter sido cobrado de verdade. Se nunca foi, venda por R$ 67 antes ou tire o valor riscado.

## Como editar

```bash
node cuidando-em-casa/organizador/gerar.cjs        # refaz o PDF
node cuidando-em-casa/pagina-de-vendas/montar.cjs  # refaz o PDF e a página
```

Precisa de Node.js e do Playwright (`npm install playwright && npx playwright install chromium`). Os textos das fichas ficam em `organizador/paginas.cjs`, e o gerador avisa se algum texto ficar cortado. Os botões repassam à Cakto os parâmetros do anúncio (`utm_source`, `fbclid` e outros).

## Licenças

Bree Serif, Nunito e Caveat: SIL Open Font License 1.1, uso comercial liberado. Ilustrações: feitas para este projeto.
