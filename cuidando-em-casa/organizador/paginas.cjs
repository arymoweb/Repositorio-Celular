// Conteúdo das 15 páginas. ex=false → fichas em branco (o PDF). ex=true → exemplo preenchido (imagens da página de vendas).
module.exports = (ex) => {
const v = (t) => (ex && t ? `<i>${t}</i>` : '');
const c = (rot, val = '', cls = '') => `<div class="c ${cls}"><span>${rot}</span>${v(val)}</div>`;
const l = (...cs) => `<div class="linha">${cs.join('')}</div>`;
const ck = (t, on) => `<div class="ck${ex && on ? ' on' : ''}"><span>${t}</span></div>`;
const cks = (g, itens) => `<div class="cks ${g}">${itens.map((i) => (Array.isArray(i) ? ck(i[0], i[1]) : ck(i))).join('')}</div>`;
const q = (on) => `<span class="q${ex && on ? ' on' : ''}"></span>`;
const pauta = (...ls) => `<div class="pauta">${ex ? ls.map((t) => `<i>${t}</i>`).join('') : ''}</div>`;
// tabela: cols = [[título, largura%]], linhas = [[células]]; completa com linhas vazias até n
const tab = (cols, linhas, n = linhas.length) => {
  const ls = [...linhas]; while (ls.length < n) ls.push(cols.map(() => ''));
  const alt = (d) => (typeof d === 'string' && !d ? '&nbsp;' : d);
  return `<div class="tab"><table><colgroup>${cols.map((x) => `<col style="width:${x[1]}%">`).join('')}</colgroup><thead><tr>${cols.map((x) => `<th>${x[0]}</th>`).join('')}</tr></thead><tbody>${ls.map((r) => `<tr>${r.map(alt).map((d) => (typeof d === 'object' ? `<td class="${d.k}">${d.h}</td>` : `<td>${d}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
};
const T = (h) => ({ k: 't', h });
const M = (on) => ({ k: 'm', h: q(on) });

const pg = (n, titulo, sub, corpo) => `<section class="pg" id="p${n}">
  <header class="topo"><div class="n">${n}</div><div><h1>${titulo}</h1><p>${sub}</p></div></header>
  <div class="corpo">${corpo}</div>
  <footer class="pe"><b>Cuidando em Casa</b><span>Material de organização. Não substitui orientação médica.</span><span>Página ${n} de 15</span></footer>
</section>`;

const cena = `<svg class="cena" viewBox="0 -52 840 652" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mesa de cozinha com a pasta de cuidado, uma xícara, um porta-comprimidos e uma planta, em frente a uma janela clara">
<defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCE9B8"/><stop offset="1" stop-color="#F6F4DF"/></linearGradient>
<linearGradient id="mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2C499"/><stop offset="1" stop-color="#CFA873"/></linearGradient>
<clipPath id="jan"><rect x="262" y="62" width="336" height="288" rx="6"/></clipPath></defs>
<rect y="-60" width="840" height="660" fill="#CFE0C8"/>
<path d="M262 350L120 600H740L598 350Z" fill="#DDE9CF" opacity=".75"/>
<rect x="244" y="44" width="372" height="324" rx="12" fill="#FFFDF5"/>
<g clip-path="url(#jan)"><rect x="262" y="62" width="336" height="288" fill="url(#ceu)"/><circle cx="500" cy="142" r="40" fill="#F6CF72"/>
<path d="M240 270C300 214 372 226 430 258S560 226 640 246V360H240Z" fill="#B9D0AE"/><path d="M240 312C320 262 410 296 470 306S580 282 640 298V360H240Z" fill="#8FB389"/>
<path d="M318 306v-46" stroke="#7A5C3E" stroke-width="7"/><path d="M318 176c30 14 42 44 32 68-8 20-56 20-64 0-10-24 2-54 32-68Z" fill="#6E9A72"/><path d="M318 176c30 14 42 44 32 68-4 10-18 15-32 15Z" fill="#5C8863"/></g>
<path d="M430 62V350M262 206H598" stroke="#FFFDF5" stroke-width="12"/><rect x="228" y="362" width="404" height="18" rx="6" fill="#FFFDF5"/><rect x="228" y="376" width="404" height="6" rx="3" fill="#B4C9AC"/>
<path d="M206 30H292C288 150 270 270 214 372C200 260 202 140 206 30Z" fill="#FBF6E9"/><path d="M206 30H236C236 160 228 280 214 372C200 260 202 140 206 30Z" fill="#EFE7D2"/>
<path d="M654 30H568C572 150 590 270 646 372C660 260 658 140 654 30Z" fill="#FBF6E9"/><path d="M654 30H624C624 160 632 280 646 372C660 260 658 140 654 30Z" fill="#EFE7D2"/><rect x="180" y="22" width="500" height="12" rx="6" fill="#B08A5B"/>
<g transform="translate(706 128)"><rect width="100" height="124" rx="6" fill="#B08A5B"/><rect x="9" y="9" width="82" height="106" fill="#FFF9EA"/><circle cx="37" cy="58" r="13" fill="#C98F68"/><path d="M22 56c0-22 31-22 31 0-6-9-24-9-31 0Z" fill="#E9E6DF"/><path d="M15 115c0-32 44-36 46 0Z" fill="#8FB389"/><circle cx="65" cy="52" r="13" fill="#B77C55"/><path d="M50 58c-4-28 34-30 30 2 0 6 0 10-3 12 0-12-4-20-9-22-5 4-12 4-18 8Z" fill="#46352A"/><path d="M42 115c2-40 49-38 49 0Z" fill="#F3C969"/></g>
<g transform="translate(40 128)"><rect width="112" height="86" rx="6" fill="#FFFDF5"/><path d="M56 68C24 48 30 22 46 24c6 1 9 6 10 10 1-4 4-9 10-10 16-2 22 24-10 44Z" fill="#D98C74"/></g>
<rect y="428" width="840" height="172" fill="url(#mesa)"/><rect y="428" width="840" height="9" fill="#EDD5B1"/>
<ellipse cx="146" cy="494" rx="92" ry="13" fill="#A87F4E" opacity=".45"/>
<g fill="#5C8863"><path d="M140 398C96 372 74 322 84 286c34 18 58 62 60 112Z"/><path d="M142 398c-6-58 8-106 36-134 16 46 4 100-30 134Z" fill="#7FA583"/><path d="M146 398c30-54 62-72 92-74-4 36-42 74-88 78Z"/><path d="M138 400c-36-14-74-12-94 6 28 20 66 18 96 0Z" fill="#7FA583"/></g>
<path d="M90 396H200L188 484a10 10 0 0 1-10 8H112a10 10 0 0 1-10-8Z" fill="#FBF6E9"/><path d="M160 396H200L188 484a10 10 0 0 1-10 8H150Z" fill="#E8DDC2"/><rect x="84" y="388" width="122" height="18" rx="6" fill="#FFFDF5"/>
<path d="M268 566L306 412H560L606 566Z" fill="#A87F4E" opacity=".45"/>
<path d="M262 556L302 402H556L598 556Z" fill="#2F5D46"/><path d="M280 546L314 410H546L580 546Z" fill="#fff"/>
<path d="M392 394h78l6 22h-90Z" fill="#F3C969"/><circle cx="431" cy="399" r="6" fill="#2F5D46"/>
<path d="M324 430H536l3 14H320Z" fill="#7FA583"/><g stroke="#B9CDB6" stroke-width="5" stroke-linecap="round"><path d="M344 462H528M340 482H534M335 504H540M330 526H546"/></g>
<g fill="none" stroke="#2F5D46" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M318 460l5 6 10-12M313 481l5 6 10-12M308 503l5 6 10-12"/></g>
<ellipse cx="700" cy="502" rx="72" ry="11" fill="#A87F4E" opacity=".45"/><path d="M728 432c44-6 46 44 0 44" fill="none" stroke="#D98C74" stroke-width="11"/><path d="M640 414H736V476c0 16-12 26-28 26H668c-16 0-28-10-28-26Z" fill="#D98C74"/><path d="M706 414h30V476c0 16-12 26-28 26h-14c10-20 12-52 12-88Z" fill="#C57860"/><ellipse cx="688" cy="414" rx="48" ry="9" fill="#7A4A33"/>
<path d="M672 396c-14-18 12-26 0-46M702 396c-14-18 12-26 0-46" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>
<g transform="translate(612 526)"><rect x="4" y="8" width="200" height="50" rx="9" fill="#A87F4E" opacity=".45"/><rect width="200" height="48" rx="9" fill="#FFFDF5"/><g fill="#BBD3B4">${[0,1,2,3,4,5,6].map((i)=>`<rect x="${7+i*27}" y="7" width="24" height="34" rx="4"${i===2?' fill="#F3C969"':''}/>`).join('')}</g><g fill="#2F5D46" font-family="Nunito" font-weight="800" font-size="17" text-anchor="middle">${[...'STQQSSD'].map((d,i)=>`<text x="${19+i*27}" y="30">${d}</text>`).join('')}</g></g>
</svg>`;

const P = [];
P[1] = `<section class="pg capa" id="p1">${cena}<div class="txt"><h1>Cuidando em Casa</h1><p>Organizador Completo do Cuidado</p>
<p class="frase">Remédios, consultas, contatos e emergência de quem você ama, tudo em um lugar só.</p>
<div class="campos">${c('Este organizador é de:', 'Lourdes Andrade')}${l(c('Quem cuida:', 'Renata (filha)', 'f2'), c('Começamos em:', '05/03'))}</div>
<p class="aviso">Material de organização. Não substitui orientação médica.</p></div></section>`;

P[2] = pg(2, 'Como usar em 10 minutos', 'Não precisa preencher tudo hoje. Faça só estas cinco coisas, nesta ordem.', `
${tab([['Tempo', 14], ['O que fazer', 72], ['Feito', 14]], [
 [T('3 min'), '<b>Ficha de emergência (página 3).</b> Preencha e prenda na geladeira. Tire uma foto e mande para a família.', M()],
 [T('3 min'), '<b>Lista de medicamentos (página 5).</b> Junte as caixas na mesa e copie o nome e a dose de cada uma.', M()],
 [T('2 min'), '<b>Contatos (página 11).</b> Anote o médico, a farmácia, um vizinho e quem da família pode ajudar.', M()],
 [T('1 min'), '<b>Rotina (página 8).</b> Escreva só os horários de acordar, comer, tomar remédio e dormir.', M()],
 [T('1 min'), '<b>Pasta.</b> Fure as folhas do lado esquerdo e guarde sempre no mesmo lugar, à vista de todos.', M()]])}
<div><h2>Quando imprimir cada folha de novo</h2>${tab([['Quando', 27], ['Quais páginas', 73]], [
 [T('Toda semana'), '6 · Controle de doses'],
 [T('Todo mês'), '10 · Gastos do mês'],
 [T('A cada consulta'), '7 · Consultas e exames'],
 [T('Quando encher'), '13 · Diário de ocorrências'],
 [T('A cada troca'), '15 · Página para quem substitui você'],
 [T('Se algo mudar'), '3, 4, 5, 8, 11, 12 e 14. Escreva a data nova e jogue a folha antiga fora.']])}</div>
<div class="duas"><div class="dica"><b>Use lápis</b> no que muda sempre, como dose e horário. Use caneta no que não muda, como nome e alergia.</div>
<div class="dica"><b>Imprima como der.</b> Funciona em preto e branco, em casa ou na papelaria. Escolha papel A4, tamanho 100%.</div></div>
<div class="bl verde"><h2>Um combinado com você</h2><p>Deixe espaços em branco sem culpa. Uma ficha pela metade, no lugar certo, já ajuda muito mais do que tudo guardado só na sua cabeça.</p></div>`);

P[3] = pg(3, 'Ficha de emergência', 'Prenda na geladeira e leve ao hospital. Dá para entender em um minuto.', `
<div>${l(c('Nome:', 'Lourdes Andrade', 'f3'), c('Nasceu em:', '12/08/1946', 'f2'))}
${l(c('CPF:', '000.000.000-00'), c('Cartão SUS:', '000 0000 0000 0000'))}
${l(c('Plano de saúde e nº:', 'não tem', 'f2'), c('Tipo de sangue:', 'O+'))}</div>
<div class="bl alerta"><div style="display:flex;justify-content:space-between"><h2 style="font-size:18pt">Alergias <small>remédio, alimento, látex</small></h2>${ck('Nenhuma conhecida')}</div><div style="display:flex;height:18mm">${pauta('DIPIRONA (incha o rosto)', 'Camarão')}</div></div>
<div><h2>Problemas de saúde</h2>${cks('g4', [['Pressão alta', 1], ['Diabetes', 1], 'Coração', 'Marca-passo', 'Já teve AVC', 'Alzheimer', 'Parkinson', 'Convulsão', 'Rins', 'Asma, pulmão', 'Câncer', 'Osteoporose'])}${c('Outros:')}</div>
<div><h2>Remédios de todo dia <small>lista completa na página 5</small></h2><div style="display:flex;height:27mm;margin-top:-2mm">${pauta('Losartana 50 mg (manhã e noite)', 'Metformina 850 mg (almoço e jantar)', 'Sinvastatina 20 mg (noite)')}</div>
<div class="linha" style="align-items:center;margin-top:1.5mm"><b style="font-size:12pt;white-space:nowrap">Toma remédio que afina o sangue?</b>${ck('Não', 1)}${ck('Sim')}${c('Qual:')}</div></div>
<div><h2>Usa</h2>${cks('g4', [['Óculos', 1], ['Dentadura', 1], 'Aparelho auditivo', 'Andador', 'Cadeira de rodas', 'Oxigênio', 'Sonda', 'Fralda'])}</div>
<div><h2>Avisar primeiro</h2>${l(c('Nome:', 'Renata (filha)', 'f2'), c('Telefone:', '(00) 90000-0001', 'f2'))}${l(c('Nome:', 'Paulo (filho)', 'f2'), c('Telefone:', '(00) 90000-0002', 'f2'))}</div>
<div class="bl borda"><h2>Endereço para a ambulância</h2>${c('Rua, número e bairro:', 'Rua das Acácias, 120, Bela Vista')}${l(c('Referência:', 'ao lado da padaria'), c('Hospital:', 'Municipal'))}</div>
<div class="linha" style="align-items:center;margin-top:auto"><div class="bl" style="background:var(--alerta);color:#fff;font:400 20pt/1 'Bree Serif';padding:3mm 5mm;flex:none">SAMU 192 &nbsp;·&nbsp; Bombeiros 193</div>${c('Atualizada em:', '05/03')}</div>`);

P[4] = pg(4, 'Perfil e histórico de saúde', 'A história que o médico pergunta e que hoje está só na sua cabeça.', `
<div><h2>Quem é</h2>${l(c('Gosta de ser chamado(a) de:'), c('Peso:', '', 'fx" style="width:32mm'), c('Altura:', '', 'fx" style="width:34mm'))}${l(c('O que acalma e deixa feliz:'))}${l(c('O que incomoda ou assusta:'))}</div>
<div class="duas"><div><h2>Enxerga e escuta</h2>${cks('', ['Enxerga bem', 'Enxerga com óculos', 'Escuta bem', 'Precisa falar mais alto'])}</div>
<div><h2>Anda e se movimenta</h2>${cks('', ['Sozinho(a)', 'Com bengala ou andador', 'Precisa de apoio de alguém', 'Fica na cama ou cadeira'])}</div></div>
<div class="cresce" style="flex:6"><h2>Doenças e tratamentos</h2>${tab([['Doença ou problema', 42], ['Desde quando', 20], ['Médico que acompanha', 38]], [], 5)}</div>
<div class="cresce" style="flex:4"><h2>Cirurgias e internações</h2>${tab([['O que foi', 42], ['Quando', 20], ['Hospital', 38]], [], 3)}</div>
<div class="cresce" style="flex:4"><h2>Vacinas <small>confira no posto quais estão em dia</small></h2>${tab([['Vacina', 28], ['Última dose', 22], ['Vacina', 28], ['Última dose', 22]], [[T('Gripe'), '', T('Pneumonia'), ''], [T('Covid-19'), '', T('Hepatite B'), ''], [T('Tétano e difteria'), '', '', '']])}</div>
<div><h2>Doenças na família <small>pais e irmãos</small></h2>${c('')}</div>`);

const med = [['Losartana 50 mg', 'Pressão', '8h e 20h', '1 comprimido, com água', 'Dr. Sérgio · 03/2023'], ['Metformina 850 mg', 'Diabetes', '12h e 19h', '1 comprimido, junto da comida', 'Dra. Helena · 06/2021'], ['Sinvastatina 20 mg', 'Colesterol', '21h', '1 comprimido, à noite', 'Dr. Sérgio · 03/2023'], ['Vitamina D', 'Ossos', '12h, só domingo', '1 cápsula, no almoço', 'Dra. Helena · 01/2025']];
P[5] = pg(5, 'Lista completa de medicamentos', 'Copie da caixa e da receita, com a dose. Leve esta folha em toda consulta e na farmácia.', `
${tab([['Remédio e dose', 25], ['Para que serve', 17], ['Horários', 17], ['Como tomar', 22], ['Quem receitou e desde quando', 19]], (ex ? med : []).map((r) => r.map((x) => v(x))), 10)}
<div class="bl borda"><h2>Só quando precisar <small>dor, febre, enjoo: escreva o que o médico orientou</small></h2>${l(c('Remédio:', 'Paracetamol 500 mg', 'f2'), c('Para:', 'dor ou febre', 'f2'))}${l(c('Quanto e de quantas em quantas horas:', 'ver receita', 'f2'), c('Máximo no dia:'))}</div>
<div class="duas"><div class="bl alerta"><h2>Não pode tomar</h2>${c('', 'Dipirona')}${c('', '')}</div>
<div class="bl"><h2>Receitas e farmácia</h2>${c('Receita vence em:', '05/09')}${c('Buscar mais em:', '28/03')}</div></div>
<div class="dica"><b>Nunca mude, corte ou pare um remédio por conta própria.</b> Isso vale também para chá, vitamina e remédio sem receita: pergunte antes ao médico ou ao farmacêutico.</div>`);

const dias = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const doses = ex ? [['Losartana 50 mg', '101'], ['Metformina 850 mg', '011'], ['Sinvastatina 20 mg', '001'], ['Vitamina D', 'dom']] : [];
const marca = (r, d, t) => { if (!r) return false; if (r[1] === 'dom') return false; return r[1][t] === '1' && (d < 3 || (d === 3 && t < 2)); };
P[6] = pg(6, 'Controle semanal de doses', 'Deu o remédio, marcou. Quando bater a dúvida “será que eu já dei?”, é só olhar aqui.', `
${l(c('Semana de:', '10/03', ''), c('até:', '16/03', ''), c('Quem está cuidando:', 'Renata e Paulo', 'f2'))}
<div class="tab doses"><table><colgroup><col style="width:23%">${dias.map(() => '<col style="width:11%">').join('')}</colgroup>
<thead><tr><th>Remédio e dose</th>${dias.map((d) => `<th style="text-align:center;padding-inline:0">${d}<div class="mtn"><span>M</span><span>T</span><span>N</span></div></th>`).join('')}</tr></thead>
<tbody>${Array.from({ length: 12 }, (_, i) => `<tr><td>${v(doses[i] && doses[i][0])}</td>${dias.map((_, d) => `<td class="m"><div class="mtn">${[0, 1, 2].map((t) => q(marca(doses[i], d, t))).join('')}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="bl verde" style="display:flex;justify-content:space-between;font-weight:700;font-size:12.5pt;padding-block:2.6mm"><span>M = manhã</span><span>T = tarde</span><span>N = noite</span><span>Risque as caixinhas que não usa</span></div>
<div><h2>Dose esquecida, recusada ou trocada</h2>${tab([['Dia e hora', 20], ['Remédio', 30], ['O que aconteceu e quem orientou', 50]], [['ter 21h', 'Sinvastatina', 'dormiu cedo, avisei o Dr. Sérgio'], ['', '', '']].map((r) => r.map((x) => v(x) || '&nbsp;<br>&nbsp;')))}</div>
<div class="dica"><b>Esqueceu uma dose?</b> Não dê duas de uma vez. Ligue para o médico ou o farmacêutico e pergunte o que fazer com aquele remédio.</div>`);

P[7] = pg(7, 'Consultas e exames', 'Preencha o começo antes de sair de casa e o fim ainda no consultório.', `
<div>${l(c('Data:', '18/03'), c('Hora:', '14h30'), c('Médico(a):', 'Dra. Helena', 'f2'))}${l(c('Especialidade:', 'Endocrinologista'), c('Local:', 'Clínica do bairro'))}</div>
<div><h2>O que mudou desde a última consulta</h2><div style="display:flex;height:27mm;margin-top:-2mm">${pauta('Tontura quando levanta da cama', 'Está comendo menos no jantar')}</div></div>
<div class="bl verde"><h2>Perguntas para fazer <small>marque as que servem para hoje</small></h2>${cks('g2', [['Ainda precisa de todos os remédios?', 1], ['Esse mal-estar é do remédio?', 1], 'Um remédio atrapalha o outro?', 'O que fazer se esquecer uma dose?', 'Que sinais pedem pronto-socorro?', ['Precisa mudar a comida ou a bebida?', 1], 'Que exercício ele(a) pode fazer?', 'Precisa de fisioterapia?', 'Que exames e vacinas faltam?', 'Quando é o retorno?'])}${c('Minha pergunta:', 'Pode tomar café à tarde?')}</div>
<div><h2>O que o médico disse <small>peça para repetir, sem vergonha</small></h2><div style="display:flex;height:45mm;margin-top:-2mm">${pauta()}</div></div>
<div class="cresce"><h2>Exames pedidos</h2>${tab([['Exame', 38], ['Onde fazer', 30], ['Data', 18], ['Pronto', 14]], Array.from({ length: 4 }, () => ['', '', '', M()]))}</div>
${l(c('Retorno em:'), c('Mudou algum remédio? Atualize as páginas 3, 5 e 6.', '', 'fx" style="border:0;color:var(--verde)'))}`);

const rot = ['Acordar e ir ao banheiro', 'Café da manhã', 'Remédios da manhã', 'Banho e troca de roupa', 'Sol, caminhada ou exercício', 'Lanche', 'Almoço', 'Remédios da tarde', 'Descanso', 'Lanche e conversa', 'Jantar', 'Remédios da noite', 'Dentes, banheiro e cama'];
P[8] = pg(8, 'Rotina diária', 'Dia parecido com o outro dá segurança para quem é cuidado e descanso para quem cuida.', `
${tab([['Hora', 13], ['Atividade', 34], ['Do jeito que ele(a) gosta', 34], ['Quem faz', 19]], [...rot.map((r) => ['', T(r), '', '']), ['', '', '', ''], ['', '', '', '']])}
<div class="duas"><div class="bl"><h2>Copos de água hoje</h2><div style="display:flex;gap:3mm;margin:1mm 0 2mm">${'<svg width="9mm" height="11mm" viewBox="0 0 18 22"><path d="M2 2H16L14 20H4Z" fill="#fff" stroke="#2F5D46" stroke-width="1.4" stroke-linejoin="round"/></svg>'.repeat(8)}</div><p style="font-size:10.5pt;color:var(--suave)">Pinte um por copo. Pergunte ao médico qual é a quantidade certa, principalmente se há problema no coração ou nos rins.</p></div>
<div class="bl verde"><h2>E você, hoje?</h2>${cks('', ['Comi com calma', 'Bebi água', 'Descansei 15 minutos', 'Falei com alguém que me faz bem'])}</div></div>`);

P[9] = pg(9, 'Sinais de alerta', 'Ajuda a decidir para quem ligar. Não dá diagnóstico nem cobre tudo.', `
<div class="bl alerta"><h2 style="font-size:20pt">Ligue 192 (SAMU) agora <small style="font-size:12pt;color:var(--tinta)">é grátis, dia e noite. Na dúvida, ligue.</small></h2>${cks('g2', ['Boca torta, fala enrolada ou fraqueza de um lado do corpo', 'Dor ou aperto forte no peito', 'Falta de ar forte ou lábios arroxeados', 'Desmaiou, não acorda ou não responde', 'Convulsão', 'Engasgou e não consegue respirar, falar ou tossir', 'Caiu e bateu a cabeça, tem dor forte ou não levanta', 'Sangramento que não para', 'Confusão mental de repente', 'Reação alérgica com inchaço no rosto ou falta de ar'])}</div>
<div class="bl" style="background:#FFF6DC;border:.5mm solid #D9A93A"><h2 style="color:#7A5A0C">Procure atendimento no mesmo dia</h2>${cks('g2', ['Febre, ou corpo mole e muito diferente do normal', 'Vômito ou diarreia que não melhora', 'Quase não bebe água ou faz pouco xixi', 'Dor para urinar, ou xixi com sangue', 'Perna inchada, quente ou dolorida', 'Ferida nova, aberta ou com mau cheiro', 'Caiu, mesmo que pareça estar bem', 'Tomou remédio errado ou dose dobrada: ligue já para 0800 722 6001'])}</div>
<div class="bl verde"><h2>Marque uma consulta e conte ao médico</h2>${cks('g2', ['Emagreceu ou perdeu o apetite', 'Dorme muito mais ou muito menos', 'Anda triste, calado(a) ou irritado(a)', 'Esquece mais coisas do que antes', 'Tropeça ou tem tontura', 'Engasga com comida ou água'])}</div>
<div class="bl borda"><h2>O que dizer quando atenderem o 192</h2><p style="font-size:12.5pt;line-height:1.5"><b>1.</b> O endereço e um ponto de referência (estão na página 3). <b>2.</b> O que aconteceu e a que horas começou. <b>3.</b> A idade, e se está acordado(a) e respirando. <b>4.</b> Remédios e alergias. <b>5.</b> Só desligue quando a pessoa do SAMU mandar.</p></div>
<div class="bl borda"><h2>Enquanto a ajuda não chega</h2><p>Fique junto. Não dê comida, água nem remédio sem orientação do 192. Se houve queda, não puxe nem levante a pessoa. Separe a ficha de emergência e os documentos, e abra o portão.</p></div>`);

P[10] = pg(10, 'Gastos do mês', 'Anote na hora, mesmo os pequenos. No fim do mês a conversa com a família fica mais fácil.', `
${l(c('Mês:'), c('Quem anota:', '', 'f2'))}
${tab([['Dia', 10], ['O que foi', 38], ['Tipo', 12], ['Quem pagou', 20], ['Valor (R$)', 20]], [], 17)}
<div class="bl verde" style="padding-block:2.6mm;font-size:11.5pt"><b>Tipo:</b> &nbsp;R&nbsp;=&nbsp;remédio &nbsp;·&nbsp; M&nbsp;=&nbsp;médico&nbsp;e&nbsp;exame &nbsp;·&nbsp; H&nbsp;=&nbsp;higiene&nbsp;e&nbsp;fralda &nbsp;·&nbsp; A&nbsp;=&nbsp;alimentação &nbsp;·&nbsp; C&nbsp;=&nbsp;cuidador &nbsp;·&nbsp; T&nbsp;=&nbsp;transporte &nbsp;·&nbsp; O&nbsp;=&nbsp;outros</div>
<div style="display:grid;grid-template-columns:1.6fr 1fr;gap:4mm"><div><h2>Divisão da família</h2>${tab([['Nome', 46], ['Parte dele(a)', 32], ['Pagou', 22]], Array.from({ length: 4 }, () => ['&nbsp;<br>&nbsp;', '', M()]))}</div>
<div class="bl borda"><h2>Total do mês</h2><div style="font:400 22pt/1 'Bree Serif';color:var(--verde);border-bottom:.45mm solid var(--linha);padding:7mm 0 2mm">R$</div><p style="margin-top:3mm;font-size:11pt;color:var(--suave)">Guarde notas e recibos num envelope atrás desta folha. Alguns podem servir no Imposto de Renda.</p></div></div>`);

P[11] = pg(11, 'Contatos importantes', 'Deixe uma cópia perto do telefone. Na hora do susto, ninguém lembra número de cabeça.', `
<div class="bl alerta"><h2>Emergência <small>ligação gratuita, em todo o Brasil</small></h2><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.4mm 5mm;font-size:12pt">${[['192', 'SAMU'], ['193', 'Bombeiros'], ['190', 'Polícia'], ['0800 722 6001', 'Intoxicação'], ['136', 'Disque Saúde (SUS)'], ['188', 'CVV, apoio emocional']].map(([n, t]) => `<div><b style="font:400 17pt/1.1 'Bree Serif';color:var(--alerta);display:block">${n}</b>${t}</div>`).join('')}</div></div>
${tab([['Quem', 31], ['Nome', 35], ['Telefone', 34]], ['Familiar 1', 'Familiar 2', 'Familiar 3', 'Vizinho(a) de confiança', 'Quem tem a chave de casa', 'Médico(a) principal', 'Outro médico(a)', 'Posto de saúde', 'Farmácia que entrega', 'Plano de saúde', 'Cuidador(a)', 'Quem cobre uma falta', 'Táxi ou motorista', '', ''].map((x) => [T(x), '', '']))}
<div class="dica"><b>No celular:</b> salve o contato principal com o nome “Emergência Filha” ou “Emergência Filho”. Quem socorre encontra mais rápido.</div>`);

P[12] = pg(12, 'Documentos: onde ficam', 'Não precisa juntar tudo hoje. Basta escrever onde cada um está guardado.', `
${tab([['Documento', 36], ['Onde está guardado', 36], ['Tem cópia', 12], ['Vence em', 16]], ['RG ou identidade nova', 'CPF', 'Certidão de nascimento ou casamento', 'Cartão do SUS', 'Carteirinha do plano de saúde', 'Carteira de vacinação', 'Receitas em uso', 'Exames e laudos', 'Cartão e extrato do INSS', 'Comprovante de endereço', 'Contrato de aluguel ou escritura', 'Procuração ou curatela', 'Seguro ou plano funerário', '', ''].map((x) => [T(x), '', M(), '']))}
<div class="duas"><div class="bl"><h2>Datas para não perder</h2>${c('Prova de vida (INSS):')}${c('Renovar receita:')}${c('Outra:')}</div>
<div class="bl borda"><h2>Quem mais sabe onde está</h2>${c('Nome:')}${c('Telefone:')}${c('Nome:')}</div></div>
<div class="bl alerta" style="padding-block:2.8mm"><b>Não escreva senhas nesta folha,</b> nem de banco, nem de cartão, nem do gov.br. Se alguém ligar pedindo dados do seu pai ou da sua mãe, desligue e ligue você para o número oficial.</div>`);

P[13] = pg(13, 'Diário de ocorrências', 'Queda, febre, noite ruim, dia bom. Duas linhas hoje valem muito na próxima consulta.', `
${tab([['Dia e hora', 16], ['O que aconteceu', 40], ['O que eu fiz', 27], ['Quem avisei', 17]], [], 11)}
<div class="bl verde"><h2>O que vale anotar</h2>${cks('g4', ['Queda', 'Febre', 'Dor', 'Tontura', 'Não comeu', 'Dormiu mal', 'Ficou confuso(a)', 'Recusou remédio', 'Intestino preso', 'Pressão medida', 'Glicemia medida', 'Um dia bom'])}</div>
<div class="dica"><b>Escreva o que você viu, não o que você acha.</b> “Caiu no banheiro às 7h e bateu o joelho” ajuda mais o médico do que “está fraco”.</div>`);

const casa = { 'Banheiro': ['Barra de apoio no box e no vaso', 'Tapete antiderrapante no box', 'Banco ou cadeira firme para o banho', 'Porta que abre pelo lado de fora'], 'Quarto': ['Luz fácil de acender deitado(a)', 'Sentado(a) na cama, o pé toca o chão', 'Caminho livre até o banheiro', 'Telefone ou sino perto da cama'], 'Sala e corredor': ['Sem tapete solto', 'Sem fio atravessando o caminho', 'Luz acesa à noite no corredor', 'Poltrona firme, com braços'], 'Cozinha': ['Tudo à mão, sem subir em banco', 'Registro do gás fechado à noite', 'Cabos de panela virados para dentro', 'Produto de limpeza longe da comida'], 'Escada e entrada': ['Corrimão firme, de preferência dos dois lados', 'Faixa antiderrapante nos degraus', 'Boa luz na porta e no quintal', 'Chave reserva com alguém de confiança'], 'Remédios e roupas': ['Remédios longe do calor e das crianças', 'Vencidos separados para a farmácia', 'Sapato fechado, com sola de borracha', 'Barra da calça sem arrastar'] };
P[14] = pg(14, 'Checklist da casa segura', 'Ande pela casa com esta folha na mão e marque o que já está certo.', `
<div class="cresce" style="display:grid;grid-template-columns:1fr 1fr;gap:4mm">${Object.entries(casa).map(([k, it]) => `<div class="bl"><h2>${k}</h2><div class="cks" style="gap:2.8mm">${it.map((x) => ck(x)).join('')}</div></div>`).join('')}</div>
<div><h2>O que falta arrumar</h2>${tab([['O que', 44], ['Quem resolve', 24], ['Até quando', 18], ['Feito', 14]], Array.from({ length: 4 }, () => ['&nbsp;<br>&nbsp;', '', '', M()]))}</div>
<div class="dica"><b>Comece pelo banheiro e pelo caminho até ele à noite.</b> Tirar tapete solto e deixar uma luz acesa não custa quase nada.</div>`);

P[15] = pg(15, 'Para quem vai me substituir', 'Entregue ao irmão, à cuidadora ou à vizinha. E vá descansar sem culpa.', `
<div>${l(c('Você vai cuidar de:', 'Lourdes Andrade', 'f2'), c('Pode chamar de:', 'Dona Lu'))}${l(c('De (dia e hora):', 'sáb 9h'), c('Até:', 'sáb 21h30'), c('Meu telefone:', '90000-0001'))}</div>
<div class="cresce" style="flex:5"><h2>Remédios neste período <small>dê só o que está escrito aqui</small></h2>${tab([['Hora', 14], ['Remédio e dose', 40], ['Como dar', 32], ['Dei', 14]], [['12h', 'Metformina 850 mg', 'junto do almoço', 1], ['19h', 'Metformina 850 mg', 'junto do jantar', 1], ['20h', 'Losartana 50 mg', 'com água', 1], ['21h', 'Sinvastatina 20 mg', 'com água', 1], ['', '', '', 0]].map((x) => [v(x[0]), v(x[1]), v(x[2]), M(x[3])]))}</div>
<div class="duas"><div class="bl"><h2>Comida e bebida</h2>${c('Pode:', 'fruta, café sem açúcar')}${c('Não pode:', 'camarão, doce')}<div style="height:2mm"></div>${ck('Engasga fácil: vá devagar')}</div>
<div class="bl"><h2>Banheiro e banho</h2>${cks('', [['Vai sozinho(a)', 1], 'Precisa de ajuda', 'Usa fralda'])}${c('Trocar às:')}</div></div>
<div class="duas"><div class="bl verde"><h2>O que acalma</h2>${c('', 'Rádio ligado baixinho')}${c('', 'Falar dos netos')}</div><div class="bl alerta"><h2>O que não fazer</h2>${c('', 'Dar dipirona (alergia)')}${c('', 'Deixar sozinha no banho')}</div></div>
<div><h2>Onde está</h2>${l(c('Remédios:', 'armário azul'), c('Chave de casa:', 'com a Neide'))}${l(c('Fraldas e roupas:', 'quarto'), c('Ficha de emergência:', 'geladeira'))}</div>
<div class="cresce" style="flex:3"><h2>Como foi o período <small>quem substituiu escreve aqui</small></h2>${pauta('Almoçou bem. Dormiu das 14h às 15h.', 'Demos uma volta no quintal. Paulo')}</div>
<div class="bl" style="background:var(--alerta);color:#fff;font-size:13pt;text-align:center"><b>Passou mal? Primeiro ligue 192. Depois, me ligue.</b></div>`);

return P;
};
