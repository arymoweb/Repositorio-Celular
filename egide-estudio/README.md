# Estúdio Égide

Um gerador próprio de fotos e vídeos das joias da [egidejoias.com.br](https://egidejoias.com.br). Você envia a foto da joia, ou escolhe uma direto do site, escolhe a cena e recebe fotos novas. Depois junta as fotos num vídeo com movimento para Reels, Stories ou Feed.

Funciona no celular e no computador e roda de graça na Cloudflare.

<img src="telas/1-fotos.png" width="260" alt="Tela de fotos"> <img src="telas/2-joias-do-site.png" width="260" alt="Joias do site">

## O que ele faz

**Fotos com IA**
- **Estúdio:** a joia sozinha em fundo branco, bege Égide, mármore, veludo azul, pedra e sombra ou superfície com reflexo.
- **Com modelo:** a joia no corpo, com recorte de catálogo: pescoço para colar, orelha para brinco, mão para anel, pulso para pulseira.
  - Fundo liso, casa, ao ar livre ou igreja.
  - 4 tons de pele, 4 roupas e opção de modelo masculino.
- **Lifestyle:** caixinha de presente, sobre a Bíblia, Natal, flores secas ou na palma da mão.
- **Formatos:** quadrado 1:1, Feed 4:5 ou Stories 9:16. Até 4 versões por vez.
- **"Escolher do site":** lê as 42 joias da loja e já preenche tipo, metal, nome e preço.
- **Galeria:** tudo o que você gera fica salvo no próprio aparelho.

**Vídeos com movimento (sem IA, sem custo, sem limite)**
- **Estilos:** Brilho, Carrossel (2 a 4 fotos), Oferta (faixa e selo de preço) e Revelação.
- **Textos:** chamada, nome, preço, detalhe, faixa de oferta e final com logo e botão "Comprar agora".
- **Formatos e duração:** Reels 9:16, Feed 4:5 ou quadrado 1:1, com 8, 10 ou 15 segundos.
- **Arquivo final:** MP4 no Chrome. O vídeo sai sem som para você colocar sua música ou sua voz no Instagram ou no CapCut.

## Quanto custa

**Nada, dentro da cota grátis da Cloudflare:**
- **Fotos:** usam o modelo FLUX.2 [klein] 4B no Workers AI. A cota grátis é de 10.000 "neurons" por dia, o que dá **cerca de 80 fotos por dia**. Ela zera às 21h, horário de Brasília. Quando acaba, o app avisa e só volta a gerar depois disso; nada é cobrado.
- **O modelo pode ser usado comercialmente:** o FLUX.2 [klein] 4B tem licença Apache 2.0.
- **Vídeos:** são feitos no seu aparelho e não gastam cota.

**Vídeo com IA (a modelo se mexendo) não está incluído.** Hoje não existe uma opção gratuita e confiável para isso; todas as boas cobram por vídeo. Para esse tipo de vídeo, use os prompts de `../egide-prompts-video/PROMPTS.md` numa ferramenta paga.

## Como colocar no ar (uma vez só, uns 10 minutos)

Você precisa de uma conta grátis na Cloudflare. Não precisa de cartão para o plano grátis.

### Caminho 1: pelo site da Cloudflare, sem terminal

1. Crie a conta em dash.cloudflare.com.
2. No menu, vá em **Compute (Workers) → Workers & Pages → Create → Import a repository**.
3. Conecte o GitHub e escolha o repositório **Repositorio-Celular**.
4. Na configuração:
   - **Branch:** `claude/amazing-curie-s353f7`, ou o `main` se você juntar este código nele.
   - **Root directory (pasta):** `egide-estudio`.
   - **Deploy command:** `npx wrangler deploy` (normalmente já vem preenchido).
5. Clique em **Deploy**. No fim aparece o endereço, algo como `https://egide-estudio.SEU-NOME.workers.dev`.
6. Abra o Worker e vá em **Settings → Variables and Secrets → Add**. Escolha o tipo **Secret**, o nome `SENHA` e uma senha só sua. Salve.
7. Abra o endereço no celular, coloque a senha em ⚙️ Ajustes e pronto.
   - No iPhone: Compartilhar → "Adicionar à Tela de Início".
   - No Android: menu ⋮ → "Instalar app".

Toda vez que o código mudar no GitHub, a Cloudflare publica de novo sozinha.

### Caminho 2: pelo terminal do computador

```bash
cd egide-estudio
npx wrangler login          # abre o navegador para entrar na Cloudflare
npx wrangler deploy         # publica
npx wrangler secret put SENHA   # cadastra a senha do estúdio
```

> **Por que a senha é obrigatória:** sem ela, qualquer pessoa com o link gastaria a sua cota grátis. Sem a SENHA cadastrada, o app não gera nada.

## Dicas para fotos melhores

- **A foto da joia é tudo.** Use fundo branco ou claro, boa luz e a peça inteira aparecendo. As fotos do próprio site (botão "Escolher do site") são as melhores.
- **Gere 2 a 4 versões** e fique só com as boas. A IA às vezes muda um detalhe da peça: confira pedras, formato e corrente antes de postar.
- **Colar:** o app manda junto um close automático do pingente para a IA copiar melhor os detalhes. Esse close aparece no canto da foto de referência.
- **Detalhe extra:** use para pedir algo específico, por exemplo "luz mais quente" ou "unhas vermelhas".
- **Se o filtro de segurança bloquear uma foto**, troque a cena ou o tipo de roupa e tente de novo.
- **Transparência:** fotos com modelo são criadas por IA. Não apresente a modelo como cliente real.

## Para testar no computador (sem Cloudflare)

```bash
cd egide-estudio
node dev/servidor-teste.mjs     # http://localhost:8787 · senha: teste
```

No teste, a "IA" é falsa: devolve a própria foto da joia depois de 2 segundos, só para conferir as telas e o vídeo.

## Arquivos

| Arquivo | O que é |
|---------|---------|
| `wrangler.jsonc` | Configuração da Cloudflare (Worker, páginas e acesso ao Workers AI) |
| `src/index.js` | Servidor: senha, produtos do site, fotos do site e geração das imagens |
| `public/index.html`, `public/estilo.css` | As telas, nas cores e fontes da Égide |
| `public/app.js` | Funcionamento das telas: foto de referência, pedidos, galeria |
| `public/prompts.js` | As cenas e os pedidos para a IA. Para criar uma cena nova, edite aqui |
| `public/video.js` | Os estilos de vídeo e a gravação no navegador |
| `dev/servidor-teste.mjs` | Servidor de teste local com IA falsa |
