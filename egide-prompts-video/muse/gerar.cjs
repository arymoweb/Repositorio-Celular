// Gera PROMPTS-MUSE.md e prompts-muse.pdf a partir da lista abaixo.
// Uso: node gerar.cjs   (precisa do Playwright, só para o PDF)
const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const REF = 'referencias/';

const FIM = 'Sem legenda e sem texto na tela.';

const PROMPTS = [
  {
    titulo: 'Colar Pentecostes · "Olha de perto"',
    estilo: 'UGC, ela fala para a câmera',
    duracao: 15,
    refs: ['01-colar-pentecostes-produto.jpg', '01-colar-pentecostes-na-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular na mão, luz natural. Joia: use exatamente a das imagens de referência, o Colar Pentecostes, uma pomba do Espírito Santo de asas abertas em banho de ouro 24k, com pontinhos de zircônia nas penas, numa corrente dourada fina. Mesmo formato, mesma cor, mesmas pedras e o mesmo tamanho da foto em que ela está sendo usada (pingente pequeno, do tamanho da unha do polegar). Não redesenhe, não aumente e não acrescente outras joias.
Mulher brasileira de uns 30 anos, pele morena clara com textura natural, cabelo castanho preso num coque solto com alguns fios soltos, blusa preta com decote em V, em pé perto da janela do quarto no fim da tarde. Ela olha para a câmera e diz: "Olha de perto essa pomba." Ela segura o pingente com o polegar e o indicador e aproxima um pouco da câmera; a luz da janela bate nas zircônias e elas brilham de leve. Corte para close do pingente apoiado na pele, a corrente subindo e descendo com a respiração. Narração feminina em português brasileiro, voz calma: "É o Colar Pentecostes, a pomba do Espírito Santo em banho de ouro 24k. Uma joia de fé para usar todo dia." Fecha com ela soltando o pingente no peito e sorrindo para a câmera.
Pele com poros e sem filtro de beleza, unhas naturais, movimentos pequenos. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Colar Fé que Brilha · Ano Novo',
    estilo: 'UGC, se arrumando para a virada',
    duracao: 15,
    refs: ['02-colar-fe-que-brilha-produto.jpg', '02-colar-fe-que-brilha-na-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz quente de casa à noite. Joia: use exatamente a das imagens de referência, o Colar Fé que Brilha, um pingente com a palavra "FÉ" em letras maiúsculas cravejadas de zircônias brancas, em banho de ouro 24k, numa corrente dourada fina. Letras, acento e pedras iguais aos da referência, e o mesmo tamanho da foto em que ela está usando (pingente pequeno, menor que uma moeda). Não redesenhe e não acrescente outras joias.
Mulher brasileira de uns 28 anos, pele parda, cabelo cacheado solto, vestido branco simples de alcinha, se arrumando para a virada do ano em frente ao espelho do quarto, com a cama bagunçada e um ventilador ao fundo. Ela termina de ajeitar o colar no pescoço, se vira para a câmera e diz: "Pronta pra virada." Corte para close do pingente no peito, as zircônias pegando a luz do abajur. Narração feminina em português brasileiro: "Colar Fé que Brilha: a palavra fé cravejada de zircônias, em banho de ouro 24k. Pra começar 2027 do jeito certo." Corte para a varanda do prédio, ela de costas para a câmera, fogos de artifício desfocados no céu; ela leva a mão ao pingente e olha para cima.
Pele com poros e sem filtro de beleza, movimentos naturais, som de festa ao longe. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Brinco Manto de Maria · Nossa Senhora Aparecida',
    estilo: 'UGC, close na orelha',
    duracao: 12,
    refs: ['03-brinco-manto-de-maria-produto.jpg', '03-brinco-manto-de-maria-na-orelha.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural da manhã. Joia: use exatamente a das imagens de referência, o Brinco Manto de Maria, um brinco pequeno de tarraxa em prata 925 no formato da imagem de Nossa Senhora Aparecida: coroa no topo e manto triangular cravejado de zircônias azul-escuras. Mesmo formato, mesmas pedras azuis e o mesmo tamanho da foto na orelha (cerca de 1 centímetro). Ele fica colado no lóbulo e não balança. Não acrescente argolas nem outros brincos.
Mulher brasileira de uns 35 anos, pele clara com sardas, cabelo castanho-escuro liso na altura dos ombros, camiseta branca, sentada no sofá da sala com uma xícara de café na mesinha. Ela olha para a câmera e diz: "Nossa Senhora pertinho de mim, todo dia." Ela prende o cabelo atrás da orelha devagar e vira um pouco o rosto, mostrando o brinco. Corte para close da orelha: o brinco de prata com as pedras azuis brilhando de leve na luz da janela. Narração feminina em português brasileiro: "Brinco Manto de Maria, em prata 925, com o manto de zircônias azuis. Pequeno, delicado e antialérgico." Fecha com ela sorrindo, a mão ainda segurando a mecha de cabelo.
Pele com poros e sem filtro de beleza, unhas naturais. ${FIM} Duração 12 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Contas de Fé + Sopro de Luz · os dois juntos',
    estilo: 'UGC, mix de colares',
    duracao: 15,
    refs: ['04-colar-contas-de-fe-produto.jpg', '04-colar-contas-de-fe-na-modelo.jpg', '04-colar-sopro-de-luz-produto.jpg', '04-colar-sopro-de-luz-na-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural. Joias: use exatamente os dois colares das imagens de referência, usados juntos, sem trocar um pelo outro. O mais longo é o Colar Contas de Fé, inspirado no terço: corrente dourada com pérolas pequenas espaçadas, uma medalha oval de Nossa Senhora e uma cruz pequena pendurada embaixo. O mais curto é o Colar Sopro de Luz, uma pomba do Espírito Santo com as asas cravejadas de zircônias, numa corrente dourada fina. Os dois em banho de ouro 24k, com os mesmos tamanhos das fotos em que estão sendo usados. Não acrescente outras joias.
Mulher brasileira de uns 30 anos, pele morena, cabelo preto ondulado solto, camisa de linho bege aberta no colo, sentada na beira da cama perto da janela. Ela olha para a câmera e diz: "O segredo é usar os dois juntos." Ela ajeita os colares com a ponta dos dedos, separando o curto do longo. Corte para close dos dois colares em camadas sobre a pele: a pomba no alto e, mais embaixo, a medalha e a cruz. Narração feminina em português brasileiro: "O Contas de Fé, com pérolas e a medalha de Nossa Senhora, e o Sopro de Luz, a pomba cravejada. Separados já são lindos. Juntos, ficam assim." Fecha com ela olhando para baixo, conferindo os colares, e sorrindo.
Pele com poros e sem filtro de beleza, unhas naturais, movimentos pequenos. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Pulseira Estrela Guia · no dia a dia',
    estilo: 'UGC, só as mãos, cortes curtos',
    duracao: 12,
    refs: ['05-pulseira-estrela-guia-produto.jpg', '05-pulseira-estrela-guia-no-pulso.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, cortes curtos, luz natural da manhã. Joia: use exatamente a das imagens de referência, a Pulseira Estrela Guia: corrente dourada delicada com estrelinhas douradas e pontos de luz de zircônia intercalados, em banho de ouro 24k. Mesmas estrelas, mesmas pedras e a mesma espessura da foto no pulso; ela é fina e fica um pouco folgada, escorregando no pulso quando o braço se mexe. Não acrescente anéis nem outras pulseiras.
Mãos de uma mulher brasileira de pele morena, unhas curtas com esmalte nude. A mão pega uma xícara de café numa mesa de madeira de padaria e a pulseira escorrega um pouco no pulso. Corte para a mão apoiada sobre uma Bíblia aberta; ela gira o pulso devagar e as zircônias brilham na luz da janela. Corte para close do pulso, foco nas estrelinhas. Narração feminina em português brasileiro, voz calma: "Estrelinhas e pontos de luz, lembrando a estrela que guiou até Belém. Pulseira Estrela Guia, em banho de ouro 24k, pra usar todo dia." Fecha com a mão fechando a Bíblia devagar.
Pele com textura natural, som ambiente de padaria. ${FIM} Duração 12 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Colar Cruz Contraste · saindo para jantar',
    estilo: 'UGC, ela fala para a câmera',
    duracao: 15,
    refs: ['06-colar-cruz-contraste-produto.jpg', '06-colar-cruz-contraste-na-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz quente do fim da tarde. Joia: use exatamente a das imagens de referência, o Colar Cruz Contraste: uma cruz latina fina em banho de ouro 24k, cravejada com uma fileira de pedras naturais pretas, numa corrente dourada fina. Mesmo formato, mesmo número de pedras pretas e o mesmo tamanho da foto em que ela está usando (cruz pequena, com cerca de 3 centímetros). Não troque as pedras pretas por pérolas e não acrescente outras joias.
Mulher brasileira de uns 32 anos, pele negra, cabelo preso num rabo de cavalo baixo, vestido de alcinha cor areia, se arrumando para sair para jantar em frente ao espelho do corredor, com a bolsa em cima do aparador. Ela olha para a câmera e diz: "Cansou de cruz comum? Olha essa." Ela pega a cruz com dois dedos e inclina devagar, mostrando bem o dourado e as pedras pretas. Corte para close da cruz apoiada na pele. Narração feminina em português brasileiro: "Colar Cruz Contraste: o preto das pedras com o dourado. Elegante, discreta e diferente das cruzes comuns." Fecha com ela pegando a bolsa, olhando para a câmera e saindo pela porta.
Pele com poros e sem filtro de beleza, unhas naturais. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Colar São Miguel Arcanjo · antes de sair de casa',
    estilo: 'UGC, oração curta',
    duracao: 15,
    refs: ['07-colar-sao-miguel-arcanjo-produto.jpg', '07-colar-sao-miguel-arcanjo-na-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural da manhã. Joia: use exatamente a das imagens de referência, o Colar São Miguel Arcanjo: uma medalha redonda dourada com a figura de São Miguel Arcanjo em relevo e a borda toda cravejada de zircônias, em banho de ouro 24k, numa corrente dourada fina. Mesmo desenho, mesma borda de pedras e o mesmo tamanho da foto em que ela está usando (medalha pequena, do tamanho de uma moeda de 10 centavos). Não acrescente outras joias.
Mulher brasileira de uns 40 anos, pele morena, cabelo castanho com alguns fios grisalhos preso de qualquer jeito, camiseta branca, na varanda de casa com plantas e o portão ao fundo, antes de sair para o trabalho. Ela segura a medalha entre os dedos, olha para ela e diz baixinho: "São Miguel Arcanjo, defendei-nos no combate." Corte para close da medalha na mão dela, o relevo e as zircônias da borda pegando o sol. Narração feminina em português brasileiro: "A medalha de São Miguel em relevo, com a borda toda cravejada. Colar São Miguel Arcanjo, em banho de ouro 24k." Fecha com ela soltando a medalha no peito, pegando a chave e abrindo o portão.
Pele com poros e sem filtro de beleza, som de passarinhos e de rua ao fundo. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Colar Calvário prateado · masculino',
    estilo: 'UGC, homem se arrumando',
    duracao: 12,
    refs: ['08-colar-calvario-prateado-produto.jpg', '08-colar-calvario-prateado-no-modelo.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural. Joia: use exatamente a das imagens de referência, o Colar Calvário prateado: um crucifixo com detalhes trabalhados, em banho de ródio branco, numa corrente masculina elo 3 por 1 de 3 milímetros. Mesmo formato, mesma cor prateada e o mesmo tamanho da foto em que ele está usando. Não troque por dourado e não acrescente outras correntes.
Homem brasileiro de uns 30 anos, pele morena, barba curta, camiseta preta, no quarto de manhã, se arrumando para sair. Ele coloca a corrente por cima da camiseta, ajeita o crucifixo no peito, olha para a câmera e diz: "Discreto e firme, do jeito que tem que ser." Corte para close do crucifixo sobre a camiseta preta, os detalhes aparecendo na luz da janela. Narração masculina em português brasileiro, voz grave e calma: "Colar Calvário: crucifixo trabalhado na corrente elo 3 por 1. Tradicional e fácil de usar todo dia." Fecha com ele pegando a chave e o celular na cômoda e saindo.
Pele com textura natural e sem filtro, movimentos naturais. ${FIM} Duração 12 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Kit Fé Completa · presente para a mãe',
    estilo: 'UGC, cena de presente',
    duracao: 20,
    refs: ['09-kit-fe-completa-produto.jpg', '09-kit-fe-completa-nas-modelos.jpg', 'caixinha-egide.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural da tarde. Joias e caixa: use exatamente as das imagens de referência. O kit tem um colar com pingente de pomba do Espírito Santo cravejado de zircônias, uma pulseira fina com um coração e um par de brincos pequenos de cruz, tudo em banho de ouro 24k, com os mesmos tamanhos das fotos em que as joias estão sendo usadas. A caixa é quadrada, com tampa creme, base azul-marinho e o logo dourado da Égide na tampa, igual à referência.
Cozinha de uma casa brasileira simples. A filha, de uns 25 anos, entrega a caixinha para a mãe, de uns 55 anos, pele morena, cabelo curto grisalho e pano de prato no ombro. A mãe abre a tampa devagar e vê as três joias. Ela leva a mão ao peito e diz: "Ai, filha... que lindo." Corte para close das mãos da mãe tirando o colar da caixa, a pomba balançando de leve. Corte para a filha fechando o colar no pescoço da mãe, as duas sorrindo para o espelho. Narração feminina em português brasileiro: "Kit Fé Completa: o colar Sopro de Luz, a pulseira Sim de Maria e o brinco Emanuel, em banho de ouro 24k. O presente mais completo da Égide." Fecha com um abraço.
Pele com poros e sem filtro de beleza, emoção contida e natural, som ambiente de cozinha. ${FIM} Duração 20 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Bastidores · embalando o pedido',
    estilo: 'UGC, cortes rápidos, só as mãos',
    duracao: 15,
    refs: ['01-colar-pentecostes-produto.jpg', 'caixinha-egide.jpg'],
    texto: `Vídeo vertical 9:16, estilo UGC, cortes rápidos, gravado de cima com celular, luz natural. Joia e caixa: use exatamente as das imagens de referência: o Colar Pentecostes (pomba de asas abertas em banho de ouro 24k com pontinhos de zircônia, corrente dourada fina, pingente do tamanho da unha do polegar) e a caixinha quadrada da Égide, com tampa creme, base azul-marinho e logo dourado.
Mesa de madeira clara com papel de seda, fita e etiquetas. Mãos femininas com unhas curtas naturais pegam o colar, ajeitam a corrente dentro da caixinha e deixam a pomba no centro. Corte: a tampa fecha. Corte: a caixinha entra num envelope de envio e a mão cola a etiqueta. Corte: a mão deixa o pacote em cima da bolsa, perto da porta, para levar aos Correios. Narração feminina em português brasileiro, animada: "Pedido de hoje saindo! Colar Pentecostes na caixinha da Égide. A gente posta em até 1 dia útil, com código de rastreio."
Som real de papel, fita e caixa, movimentos rápidos e naturais. ${FIM} Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`,
  },
  {
    titulo: 'Vídeo premium sem fala · veludo azul e luz dourada',
    estilo: 'produto, sem pessoa',
    duracao: 10,
    refs: ['01-colar-pentecostes-produto.jpg'],
    texto: `Vídeo vertical 9:16, 10 segundos, visual premium em azul-marinho profundo e dourado. Joia: use exatamente a da imagem de referência, o Colar Pentecostes, uma pomba de asas abertas em banho de ouro 24k com pontinhos de zircônia nas penas, numa corrente dourada fina, no tamanho real de um pingente pequeno. O colar está deitado sobre um tecido de veludo azul-marinho, a corrente formando uma curva suave. Um feixe de luz quente passa devagar sobre o pingente e as zircônias brilham uma a uma, sem faíscas artificiais. Câmera em macro, deslizando suave da corrente até a pomba, foco raso. Nos 2 últimos segundos, a câmera sobe devagar para uma área lisa de veludo azul-marinho, vazia e sem nada escrito, para o logo entrar depois na edição. Sem narração, trilha instrumental leve com piano e cordas suaves. Sem texto, sem logo e sem marca d'água.`,
  },
];

const MODELO = `Vídeo vertical 9:16, estilo UGC gravado com celular, luz natural. Joia: use exatamente a das imagens de referência, o [NOME DA JOIA]: [como ela é: formato, metal, pedras, corrente]. Mesmo formato, mesma cor, mesmas pedras e o mesmo tamanho da foto em que ela está sendo usada. Não redesenhe, não aumente e não acrescente outras joias.
[Pessoa: idade, pele, cabelo, roupa] em [lugar real, com um detalhe do dia a dia]. Ela olha para a câmera e diz: "[frase curta]". [Uma ação simples com a joia]. Corte para close da joia [como ela se comporta: a corrente acompanha a respiração / o brinco não balança / a pulseira escorrega no pulso]. Narração feminina em português brasileiro: "[nome da joia + 1 detalhe + 1 benefício]". Fecha com [ação final].
Pele com poros e sem filtro de beleza, unhas naturais, movimentos pequenos. Sem legenda e sem texto na tela. Duração 15 segundos, tom caseiro e realista, sem aparência de comercial.`;

const COMO_USAR = [
  ['Suba as fotos indicadas em cada prompt', 'Sempre as duas: a joia no fundo branco (mostra os detalhes) e a joia sendo usada (mostra o tamanho real no corpo). Só com texto, a IA inventa uma joia parecida, mas diferente, e quase sempre grande demais. As fotos estão na pasta `referencias/` e vêm das páginas dos produtos no site.'],
  ['Configure o vídeo', 'Formato 9:16 e a duração indicada em cada prompt. O Muse faz vídeos de 4 a 30 segundos, em 720p, com som e fala.'],
  ['Cole o prompt inteiro', 'Copie o bloco todo, do "Vídeo vertical" até o fim.'],
  ['Gere 2 ou 3 versões e confira', 'Veja se a joia manteve o formato, as pedras e o tamanho, se as mãos estão certas e se a fala saiu em português, com a boca acompanhando.'],
  ['Coloque a legenda e o preço na edição', 'Os prompts pedem "sem legenda e sem texto na tela" porque a IA costuma errar letras, acentos e números. Use a legenda automática do CapCut ou do Instagram. Se quiser a legenda embutida, como no seu PDF, troque essa frase por "Legenda grande em português embutida na tela" e confira a ortografia.'],
  ['Para usar o seu próprio áudio', 'Troque a fala e a narração por: "Sem fala e sem música, só som ambiente baixo."'],
];

const RECEITA = [
  'Celular na mão e luz natural, nada de estúdio: "estilo UGC gravado com celular".',
  'Uma pessoa comum e concreta: idade, tom de pele, cabelo e roupa do dia a dia.',
  'Um lugar de verdade com bagunça leve: cama desarrumada, ventilador, xícara na mesa.',
  'Ações pequenas e simples, uma de cada vez, com "Corte para…" entre as cenas.',
  'Fala curta e natural em português, como alguém falaria de verdade.',
  'O fechamento que já funcionou no seu PDF: "tom caseiro e realista, sem aparência de comercial".',
  'Novo, só para joias: tamanho real ("do tamanho da unha do polegar") e como a peça se comporta: a corrente acompanha a respiração, o brinco de tarraxa não balança, a pulseira escorrega no pulso, o brilho só aparece quando a peça pega luz.',
];

// ---------- Markdown ----------
function md() {
  let s = `# Égide · prompts para o Muse (vídeos realistas com as joias)\n\n`;
  s += `Prompts para o **Muse Video 2**, o gerador de vídeo da Meta, no mesmo formato dos prompts que deram vídeos realistas no seu PDF: UGC de celular, luz natural, pessoa comum, fala em português e "sem aparência de comercial". Cada prompt indica as **fotos da joia que você deve subir junto**.\n\n`;
  s += `## Como usar\n\n`;
  COMO_USAR.forEach(([t, d], i) => { s += `${i + 1}. **${t}.** ${d}\n`; });
  s += `\n## O que deixa o vídeo com cara de real\n\n`;
  RECEITA.forEach((r) => { s += `- ${r}\n`; });
  s += `\n---\n`;
  PROMPTS.forEach((p, i) => {
    const n = String(i + 1).padStart(2, '0');
    s += `\n## ${n} · ${p.titulo}\n\n`;
    s += `**${p.duracao} s · 9:16 · ${p.estilo}**\n\n`;
    s += `**Suba no Muse:** ${p.refs.map((r) => `[\`${r}\`](${REF}${r})`).join(' + ')}\n\n`;
    s += '```\n' + p.texto + '\n```\n';
  });
  s += `\n---\n\n## Para as outras joias da loja\n\n`;
  s += `Use este modelo. As duas fotos para subir são as duas primeiras da página do produto no site: a joia no fundo branco e a joia sendo usada.\n\n`;
  s += '```\n' + MODELO + '\n```\n';
  s += `\n## Cuidado\n\n`;
  s += `- **A pessoa é criada por IA.** Nos prompts ela apresenta a joia; ninguém diz que comprou ou que é cliente. Mantenha assim: o CONAR exige que depoimentos sejam verdadeiros.\n`;
  s += `- **No anúncio da Meta**, marque a opção de conteúdo feito com IA quando ela aparecer, ou escreva "vídeo criado com IA" na legenda.\n`;
  s += `- **Preços** ficam fora do vídeo e entram na legenda ou na edição. Assim o vídeo continua valendo se o preço mudar.\n`;
  s += `- **Se a sua caixinha real for diferente** da foto \`caixinha-egide.jpg\`, suba uma foto da sua no lugar.\n`;
  return s;
}

// ---------- PDF ----------
function html() {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fontes = '../../egide-posts/assets/fontes/';
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face{font-family:Cormorant;font-weight:600;src:url(${fontes}cormorant-latin-600-normal.woff2)}
@font-face{font-family:Cormorant;font-weight:600;font-style:italic;src:url(${fontes}cormorant-latin-600-italic.woff2)}
@font-face{font-family:Jost;font-weight:400;src:url(${fontes}jost-latin-400-normal.woff2)}
@font-face{font-family:Jost;font-weight:500;src:url(${fontes}jost-latin-500-normal.woff2)}
@font-face{font-family:Jost;font-weight:600;src:url(${fontes}jost-latin-600-normal.woff2)}
@page{size:A4;margin:16mm 15mm}
*{box-sizing:border-box}
body{margin:0;font:400 10.2pt/1.5 Jost,sans-serif;color:#0E1A2B}
.capa{background:#0E1A2B;color:#FBF7EF;border-radius:14px;padding:22px 26px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center}
.capa h1{margin:0;font:600 25pt/1.05 Cormorant}.capa h1 em{color:#E9C987}
.capa p{margin:8px 0 0;font-size:9.6pt;color:rgba(251,247,239,.8);max-width:420px}
.capa img{height:52px}
h2{font:600 16pt/1.1 Cormorant;margin:16px 0 8px;color:#0E1A2B}
ol,ul{margin:0;padding-left:18px}li{margin:3px 0}
code{font-family:Jost;background:#F3EADB;padding:0 4px;border-radius:3px}
.card{break-inside:avoid;border:1px solid #E3D6BF;border-radius:12px;padding:14px 16px;margin:12px 0;background:#FFFDF8}
.card .top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.card h3{margin:0;font:600 15pt/1.1 Cormorant}.card h3 b{color:#A8792F;font-style:italic;margin-right:6px}
.meta{font:500 8.6pt/1 Jost;letter-spacing:.06em;color:#7A5619;white-space:nowrap}
.refs{display:flex;gap:8px;margin:10px 0 8px;align-items:flex-end}
.refs figure{margin:0;width:88px}.refs img{width:88px;height:88px;object-fit:cover;border-radius:8px;border:1px solid #E3D6BF;display:block}
.refs figcaption{font-size:6.6pt;line-height:1.25;color:#555;margin-top:3px;word-break:break-all}
.refs .rot{font:600 8pt/1.3 Jost;color:#0E1A2B;width:70px;align-self:center}
.prompt{background:#F6F0E4;border-left:3px solid #A8792F;border-radius:6px;padding:10px 12px;font-size:9.3pt;line-height:1.5;white-space:pre-wrap}
.quebra{break-before:page}
</style></head><body>
<div class="capa"><div><h1>Prompts para o <em>Muse</em></h1><p>Vídeos realistas das joias da Égide no estilo dos prompts que funcionaram no seu PDF. Suba as fotos de cada joia e cole o prompt inteiro.</p></div><img src="../../egide-marca/egide-logo-horizontal-clara.svg"></div>
<h2>Como usar</h2><ol>${COMO_USAR.map(([t, d]) => `<li><b>${t}.</b> ${esc(d).replace(/`([^`]+)`/g, '<code>$1</code>')}</li>`).join('')}</ol>
<h2>O que deixa o vídeo com cara de real</h2><ul>${RECEITA.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
<div class="quebra"></div>
${PROMPTS.map((p, i) => `<div class="card"><div class="top"><h3><b>${String(i + 1).padStart(2, '0')}</b>${esc(p.titulo)}</h3><span class="meta">${p.duracao} s · 9:16 · ${esc(p.estilo).toUpperCase()}</span></div>
<div class="refs"><span class="rot">Suba no Muse:</span>${p.refs.map((r) => `<figure><img src="${REF}${r}"><figcaption>${r}</figcaption></figure>`).join('')}</div>
<div class="prompt">${esc(p.texto)}</div></div>`).join('')}
<div class="card"><div class="top"><h3>Para as outras joias da loja</h3></div><p style="margin:6px 0 8px">Suba as duas primeiras fotos da página do produto no site (fundo branco + joia sendo usada) e preencha os colchetes.</p><div class="prompt">${esc(MODELO)}</div></div>
<h2>Cuidado</h2><ul>
<li><b>A pessoa é criada por IA.</b> Nos prompts ela apresenta a joia; ninguém diz que comprou ou que é cliente. O CONAR exige que depoimentos sejam verdadeiros.</li>
<li><b>No anúncio da Meta</b>, marque a opção de conteúdo feito com IA quando ela aparecer, ou escreva "vídeo criado com IA" na legenda.</li>
<li><b>Preços</b> ficam fora do vídeo e entram na legenda ou na edição.</li>
<li><b>Se a sua caixinha real for diferente</b> da foto <code>caixinha-egide.jpg</code>, suba uma foto da sua no lugar.</li></ul>
</body></html>`;
}

(async () => {
  fs.writeFileSync(path.join(AQUI, 'PROMPTS-MUSE.md'), md());
  for (const p of PROMPTS) for (const r of p.refs) if (!fs.existsSync(path.join(AQUI, REF, r))) throw new Error('falta ' + r);
  const arq = path.join(AQUI, '.prompts-muse.html');
  fs.writeFileSync(arq, html());
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const pg = await b.newPage();
  await pg.goto('file://' + arq);
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await pg.pdf({ path: path.join(AQUI, 'prompts-muse.pdf'), format: 'A4', printBackground: true, margin: { top: '16mm', bottom: '16mm', left: '15mm', right: '15mm' } });
  await b.close();
  fs.unlinkSync(arq);
  console.log('PROMPTS-MUSE.md e prompts-muse.pdf gerados');
})().catch((e) => { console.error(e); process.exit(1); });
