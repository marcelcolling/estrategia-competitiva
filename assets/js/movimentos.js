/* =========================================================
   Manual de aplicação do Cap. 5: planejar uma jogada competitiva.
   Tudo fica no navegador.
   Chave: ec_v1::movimentos = { atual, lista:[{id,nome,criado,atualizado,dados}] }
   dados.jogadas = [{nome, tipo, lag:{...}, dura:{...}, influenciar, leitura}]; dados.sel = jogada aberta
   Pode importar a linha de base de uma leitura de sinais do Cap. 4 (ec_v1::sinais).
   ========================================================= */
(function () {
  'use strict';
  var EC = window.EC;

  /* ---------- listas (redação nossa; páginas do livro) ---------- */
  var SNP = [['Sim', 2, 'ruim'], ['Em parte', 1, 'medio'], ['Não', 0, 'bom']];      // "sim" é ruim
  var SNP_B = [['Sim', 2, 'bom'], ['Em parte', 1, 'medio'], ['Não', 0, 'ruim']];    // "sim" é bom
  var SNP_M = [['Sim', 2, 'medio'], ['Em parte', 1, 'medio'], ['Não', 0, 'medio']];
  // cada item: [id, título, página]
  var INST = [
    ['numero', 'Há muitos concorrentes', 'p. 90'],
    ['equil', 'Os concorrentes têm força parecida', 'p. 90'],
    ['padrao', 'O produto é pouco diferenciado', 'p. 90'],
    ['fixos', 'Custos fixos altos ou pressão para encher a capacidade', 'p. 90'],
    ['cresc', 'O mercado cresce devagar', 'p. 90'],
    ['metas', 'Os concorrentes têm metas e visões muito diferentes', 'p. 90'],
    ['apostas', 'Cada um tem muito em jogo neste negócio', 'p. 90'],
    ['segm', 'O mercado é pouco segmentado', 'p. 90']
  ];
  var ESTAB = [
    ['contin', 'Os mesmos concorrentes, e os mesmos dirigentes, convivem há muito tempo', 'p. 90'],
    ['areas', 'Vocês se enfrentam em mais de um mercado ou linha de produto', 'p. 90'],
    ['lig', 'Há ligações entre as empresas (joint ventures, participações)', 'p. 90'],
    ['info', 'Cada um tem boa informação sobre o outro', 'pp. 90–91']
  ];
  var TIPOS = {
    naoamea1: 'Não ameaçadora: melhora os rivais mesmo que não sigam',
    naoamea2: 'Não ameaçadora: só melhora todos se a maioria seguir',
    naoamea3: 'Não ameaçadora: funciona porque os rivais não vão seguir',
    ameaca: 'Ameaçadora: melhora a nossa posição às custas dos rivais',
    defesa: 'Defensiva: dissuadir ou responder a um ataque'
  };
  var LAG = [
    ['percep', 'Ele vai demorar a perceber a jogada', 'p. 96'],
    ['montar', 'Montar uma resposta leva tempo para ele (produto, fábrica, canal, equipe)', 'pp. 96–97'],
    ['pontual', 'Ele não consegue responder só a nós sem custo nos próprios negócios', 'p. 97'],
    ['metas', 'Responder prejudicaria outra meta dele (metas conflitantes)', 'pp. 97–98']
  ];
  var DURA = [
    ['provavel', 'A jogada atinge metas importantes dele, e por isso a resposta é provável', 'p. 95'],
    ['eficaz', 'A resposta dele seria eficaz contra nós', 'p. 95'],
    ['dura', 'Ele tem recursos e disposição para responder com força (botão quente)', 'p. 95'],
    ['escalada', 'Há risco de a troca de respostas virar uma guerra', 'pp. 88–89']
  ];
  var BLOCOS = [
    ['mecanismos', 'Temos os meios para cumprir (capacidade, caixa, produto pronto)', 'pp. 101–102'],
    ['intencao', 'A intenção está clara para o concorrente', 'p. 102'],
    ['recuar', 'É caro ou impossível voltar atrás (contratos, ativos, anúncio público)', 'p. 103'],
    ['detectar', 'O concorrente consegue ver se cumprimos', 'pp. 104–105']
  ];
  var COMP = {
    manter: 'Vamos manter a jogada', retaliar: 'Vamos retaliar se ele atacar', confianca: 'Não vamos atacar (confiança)'
  };
  var QUAD = {
    evite: ['Evite ou reformule', 'Resposta rápida e dura: a jogada tende a provocar uma guerra que deixa a empresa pior do que começou (pp. 88–89).'],
    troca: ['Cuidado com a troca', 'O ganho vem antes da resposta, mas ela seria dura: compare o ganho do período com a perda depois (p. 98).'],
    limitado: ['Ganho limitado, risco baixo', 'A resposta vem logo, mas branda: o ganho dura pouco. Útil como ajuste ou como sinal.'],
    janela: ['Janela de oportunidade', 'Resposta lenta e branda: o terreno mais favorável para uma jogada (pp. 96–98).']
  };
  var PASSOS = [
    { id: 'base', t: 'Ponto de partida' }, { id: 'inst', t: 'Instabilidade da indústria' }, { id: 'jog', t: 'Jogadas em estudo' },
    { id: 'lag', t: 'Quanto tempo até a retaliação?' }, { id: 'dura', t: 'Quão dura seria a retaliação?' }, { id: 'mapa', t: 'Mapa das jogadas' },
    { id: 'comp', t: 'Compromisso' }, { id: 'com', t: 'Comunicação e defesa' }, { id: 'rel', t: 'Relatório' }
  ];

  /* ---------- armazenamento ---------- */
  var BD, raiz, passo = 0;
  function carregar() {
    BD = EC.ler('movimentos', null);
    if (!BD || !Array.isArray(BD.lista)) BD = { atual: null, lista: [] };
    if (!BD.lista.length) novo('Plano 1', true);
    if (!atual()) BD.atual = BD.lista[0].id;
  }
  function gravar() { var d = atual(); if (d) d.atualizado = new Date().toISOString(); EC.gravar('movimentos', BD); }
  function atual() { for (var i = 0; i < BD.lista.length; i++) if (BD.lista[i].id === BD.atual) return BD.lista[i]; return null; }
  function dados() { var d = atual(); if (!d.dados) d.dados = {}; return d.dados; }
  function novo(nome, silencioso, base) {
    var d = { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nome, criado: new Date().toISOString(), atualizado: new Date().toISOString(), dados: base || { concorrente: nome } };
    BD.lista.push(d); BD.atual = d.id; passo = 0;
    if (!silencioso) gravar();
    return d;
  }
  function pegar(obj, c) { return c.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }
  function por(obj, c, v) {
    var ks = c.split('.'), o = obj;
    for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
    o[ks[ks.length - 1]] = v;
  }
  function esc(s) { return EC.esc(s); }
  function nomeAnalise(d) { return (d.concorrente || 'Concorrente') + (d.empresa ? ' · ' + d.empresa : ''); }
  function lista() { var d = dados(); if (!Array.isArray(d.jogadas)) d.jogadas = []; return d.jogadas; }
  function selAtual() {
    var l = lista(), d = dados(), i = parseInt(d.sel, 10);
    if (!(i >= 0 && i < l.length)) i = 0;
    return l.length ? i : -1;
  }

  /* ---------- cálculos ---------- */
  function indice(itens, resp) {
    var soma = 0, n = 0;
    itens.forEach(function (it) { var v = resp && resp[it[0]]; if (v != null && v !== '') { soma += Number(v); n++; } });
    return n ? { v: soma / (2 * n), n: n, total: itens.length } : { v: null, n: 0, total: itens.length };
  }
  function lag(j) { return indice(LAG, j && j.lag); }
  function dura(j) { return indice(DURA, j && j.dura); }
  function quadrante(l, r) {
    if (l == null || r == null) return null;
    return r >= 0.5 ? (l >= 0.5 ? 'troca' : 'evite') : (l >= 0.5 ? 'janela' : 'limitado');
  }
  function mapa() {
    return lista().map(function (j, i) {
      var l = lag(j).v, r = dura(j).v;
      return { i: i, nome: j.nome || 'Jogada sem descrição', lag: l, dura: r, quad: quadrante(l, r) };
    });
  }
  function pct(x) { return x == null ? '—' : Math.round(x * 100) + '%'; }
  function leituraInst() {
    var a = indice(INST, pegar(dados(), 'inst.cond')).v, b = indice(ESTAB, pegar(dados(), 'inst.estab')).v;
    if (a == null) return '';
    if (a >= 0.5 && (b == null || b < 0.5)) return 'Indústria propensa a guerras e com poucos freios: jogadas ameaçadoras são especialmente arriscadas, e as defensivas também (p. 90).';
    if (a >= 0.5) return 'A estrutura empurra para a rivalidade, mas há freios importantes (convivência, várias áreas, informação). Não os desgaste com jogadas mal pensadas.';
    if (b != null && b >= 0.5) return 'Indústria relativamente estável: há espaço para jogadas, desde que não ameacem as metas centrais dos rivais.';
    return 'Pouca pressão estrutural para a guerra, mas também poucos freios: uma jogada mal lida pode surpreender. Acompanhe os sinais (Capítulo 4).';
  }

  /* ---------- formulário ---------- */
  function texto(c, rot, dica, linhasN, ph) {
    var v = pegar(dados(), c) || '';
    return '<div class="campo-g"><label for="k-' + c + '">' + rot + (dica ? '<small>' + dica + '</small>' : '') + '</label>' +
      (linhasN === 1 ? '<input class="campo" id="k-' + c + '" data-k="' + c + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">'
        : '<textarea class="campo" id="k-' + c + '" data-k="' + c + '" rows="' + (linhasN || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v) + '</textarea>') + '</div>';
  }
  function botoes(c, ops) {
    var v = pegar(dados(), c);
    return '<div class="escolha" role="group">' + Object.keys(ops).map(function (k) {
      return '<button type="button" data-esc="' + c + '" data-v="' + k + '" class="' + (v === k ? 'on' : '') + '" aria-pressed="' + (v === k) + '">' + ops[k] + '</button>';
    }).join('') + '</div>';
  }
  function escolha(c, rot, ops) { return '<div class="campo-g"><label>' + rot + '</label>' + botoes(c, ops) + '</div>'; }
  function seletor(c, ops, rot, id) {
    var v = pegar(dados(), c) || '';
    return '<div><label for="' + id + '">' + rot + '</label><select class="campo" id="' + id + '" data-k="' + c + '"><option value="">Escolha…</option>' +
      Object.keys(ops).map(function (k) { return '<option value="' + k + '"' + (v === k ? ' selected' : '') + '>' + esc(ops[k]) + '</option>'; }).join('') + '</select></div>';
  }
  function itens(base, lst, ops) {
    var r = pegar(dados(), base) || {};
    return lst.map(function (it) {
      var v = r[it[0]];
      return '<div class="det"><div class="det-t">' + esc(it[1]) + (it[2] ? '<small>' + esc(it[2]) + '</small>' : '') + '</div><div class="det-ops" role="group" aria-label="' + esc(it[1]) + '">' +
        ops.map(function (op) {
          var on = v != null && String(v) === String(op[1]);
          return '<button type="button" data-item="' + base + '" data-id="' + it[0] + '" data-val="' + op[1] + '" data-tom="' + op[2] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(op[0]) + '</button>';
        }).join('') + '</div></div>';
    }).join('');
  }
  function linhaMedidor(rot, x, cor) {
    return '<div class="sg-linha"><span>' + rot + '</span><span class="trilho">' + (x == null ? '' : '<span style="width:' + Math.max(3, x * 100) + '%;background:' + cor + '"></span>') + '</span><b>' + pct(x) + '</b></div>';
  }
  function htmlLinhaJogada(j, i) {
    return '<div class="det sin-linha mov-linha"><div class="det-t"><input class="campo" data-k="jogadas.' + i + '.nome" value="' + esc(j.nome || '') + '" aria-label="Jogada ' + (i + 1) + '" placeholder="Descreva a jogada (o que a empresa faria)">' +
      '<small>Jogada ' + (i + 1) + ' · <button type="button" class="sin-del" data-acao="del-jogada" data-i="' + i + '">remover</button></small>' +
      '<div class="mov-campos">' + seletor('jogadas.' + i + '.tipo', TIPOS, 'Tipo de jogada', 'k-jt' + i) + '</div></div></div>';
  }
  function htmlSel(i) {
    var l = lista();
    return '<div class="sin-lista-sel"><label for="k-sel">Jogada em análise</label><select class="campo" id="k-sel" data-sel-jogada>' +
      l.map(function (j, n) { return '<option value="' + n + '"' + (n === i ? ' selected' : '') + '>' + (n + 1) + '. ' + esc(j.nome || 'Jogada sem descrição') + '</option>'; }).join('') + '</select></div>';
  }
  function semJogadas() { return '<p class="vazio">Descreva pelo menos uma jogada no passo 3 para avaliá-la aqui.</p>'; }
  function htmlMapa() {
    var m = mapa().filter(function (x) { return x.quad; });
    if (!m.length) return '<p class="vazio">Avalie a demora (passo 4) e a dureza (passo 5) de pelo menos uma jogada para vê-la no mapa.</p>';
    function cel(q) {
      var it = m.filter(function (x) { return x.quad === q; });
      return '<div class="sm-cel mv-' + q + '" data-quad="' + q + '"><h6>' + QUAD[q][0] + '</h6><p>' + QUAD[q][1] + '</p>' +
        (it.length ? '<ul>' + it.map(function (x) { return '<li data-jog="' + x.i + '">' + esc(x.nome) + ' <small>(' + pct(x.lag) + ' · ' + pct(x.dura) + ')</small></li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    return '<div class="sin-mapa" role="group" aria-label="Mapa das jogadas">' +
      '<span class="sm-eixo sm-eixo-v sm-a1">Resposta mais dura</span><span class="sm-eixo sm-eixo-v sm-a2">Resposta mais branda</span>' +
      cel('evite') + cel('troca') + cel('limitado') + cel('janela') +
      '<span class="sm-eixo sm-b1">Resposta rápida</span><span class="sm-eixo sm-b2">Resposta lenta</span></div>' +
      '<p class="fonte-ref">Entre parênteses: demora · dureza. O corte em 50% é uma convenção do guia; a decisão é sua.</p>';
  }

  function leiturasCap4() {
    var bd = EC.ler('sinais', null);
    return bd && Array.isArray(bd.lista) ? bd.lista : [];
  }

  /* ---------- passos ---------- */
  function htmlPasso(id) {
    var d = dados(), i, j;
    switch (id) {
      case 'base':
        var ls = leiturasCap4();
        return '<p class="ajuda">Porter supõe que o concorrente já foi analisado (p. 91) e que os seus sinais são lidos (p. 89). Se você fez a leitura de sinais do Capítulo 4 neste navegador, importe-a: o resumo abaixo é preenchido com a linha de base e com o que os sinais disseram.</p>' +
          (ls.length ? '<div class="diag-barra" style="margin-bottom:1rem"><label for="k-imp">Leitura do Cap. 4</label><select class="campo" id="k-imp" style="width:auto;flex:1;min-width:180px">' +
            ls.map(function (x) { return '<option value="' + x.id + '">' + esc(x.nome || 'Sem nome') + '</option>'; }).join('') +
            '</select><button type="button" class="btn btn-sec" data-acao="importar">Importar</button></div>' : '<p class="vazio">Nenhuma leitura de sinais do Capítulo 4 neste navegador. Você pode preencher o resumo à mão ou fazer a leitura e importar depois.</p>') +
          '<div class="campos-2">' + texto('empresa', 'Sua empresa', '', 1, 'Ex.: Padaria Bom Grão') + texto('concorrente', 'Principal concorrente afetado pela jogada', 'Dá o nome ao plano.', 1) + '</div>' +
          texto('industria', 'Qual é a indústria?', '', 2) +
          texto('objetivo', 'O que a sua empresa quer com a jogada?', 'Ex.: crescer num segmento, defender uma posição, encher capacidade.', 2) +
          '<h5 style="margin:1.2rem 0 0.2rem">O que você sabe do concorrente</h5>' +
          texto('base.metas', 'O que ele quer (metas)', '', 2) +
          texto('base.hipoteses', 'Em que ele acredita (hipóteses)', '', 2) +
          texto('base.botoes', 'Botões quentes', 'Onde uma ameaça provoca resposta desproporcional.', 2) +
          texto('base.capacidades', 'Em que ele é melhor e em que é pior', '', 2) +
          texto('sinais', 'O que os sinais recentes dizem', 'Do Capítulo 4.', 2);
      case 'inst':
        return '<p class="ajuda">Quão perigoso é mexer nesta indústria? A estrutura empurra para a guerra; outras condições a freiam (pp. 89–91). "Sim" nas condições aumenta a instabilidade; "sim" nos freios a reduz.</p>' +
          '<h5 style="margin:0.6rem 0 0.2rem">Condições que empurram para a guerra</h5>' + itens('inst.cond', INST, SNP) +
          '<h5 style="margin:1.2rem 0 0.2rem">Freios</h5>' + itens('inst.estab', ESTAB, SNP_B) +
          '<div class="sintese-graf" data-medidores="inst"></div>' +
          texto('inst.leitura', 'Sua leitura', 'Quão arriscadas ficam as jogadas ofensivas e defensivas nesta indústria?', 2);
      case 'jog':
        var l = lista();
        return '<p class="ajuda">Liste as jogadas que a empresa está considerando, pelo menos duas. Classifique cada uma: não ameaçadora (de três tipos), ameaçadora ou defensiva (módulos 4 a 6).</p>' +
          (l.length ? l.map(htmlLinhaJogada).join('') : '<p class="vazio">Nenhuma jogada descrita ainda.</p>') +
          '<div class="mod-fim-acoes" style="margin:0.8rem 0"><button type="button" class="btn btn-sec" data-acao="add-jogada">+ Jogada</button></div>';
      case 'lag':
        i = selAtual(); if (i < 0) return semJogadas(); j = lista()[i];
        return '<p class="ajuda">Quanto tempo o concorrente leva para responder? Use as quatro fontes de demora (pp. 96–98). "Sim" significa resposta mais lenta.</p>' + htmlSel(i) +
          itens('jogadas.' + i + '.lag', LAG, SNP_B) +
          '<div class="sintese-graf" data-medidores="lag"></div>' +
          texto('jogadas.' + i + '.influenciar', 'Como aumentar a demora?', 'Sigilo, metas conflitantes, uma jogada difícil de responder só contra vocês (p. 98).', 2);
      case 'dura':
        i = selAtual(); if (i < 0) return semJogadas(); j = lista()[i];
        return '<p class="ajuda">Quando a resposta vier, quão dura ela será (p. 95)? "Sim" puxa a leitura para o lado duro.</p>' + htmlSel(i) +
          itens('jogadas.' + i + '.dura', DURA, SNP) +
          '<div class="sintese-graf" data-medidores="dura"></div>' +
          texto('jogadas.' + i + '.leitura', 'Sua leitura desta jogada', 'O ganho até a resposta compensa o que vem depois?', 2);
      case 'mapa':
        var ops = {};
        lista().forEach(function (x, n) { ops[String(n)] = (n + 1) + '. ' + (x.nome || 'Jogada sem descrição'); });
        return '<p class="ajuda">As jogadas avaliadas, pela demora e pela dureza da resposta. Olhe as duas coisas juntas: uma resposta lenta e dura pode ser pior que uma rápida e branda (p. 98).</p>' +
          '<div data-mapa></div>' +
          (lista().length ? '<div class="campo-g">' + seletor('mapa.escolhida', ops, 'Jogada escolhida', 'k-esc') + '</div>' : '') +
          texto('mapa.porque', 'Por que esta jogada?', 'E o que fazer com as outras: descartar, reformular, guardar para depois?', 3);
      case 'comp':
        return '<p class="ajuda">Um compromisso só convence se tiver os quatro blocos (pp. 101–105). Diga que tipo de compromisso a jogada pede e avalie se ele está de pé.</p>' +
          escolha('comp.tipo', 'Que tipo de compromisso?', COMP) +
          itens('comp.blocos', BLOCOS, SNP_B) +
          '<div class="sintese-graf" data-medidores="comp"></div>' +
          texto('comp.como', 'Como a empresa vai se comprometer', 'Ativos, contratos, anúncios, capacidade (p. 103).', 2) +
          texto('comp.falha', 'E se o concorrente pagar para ver?', 'A empresa cumpre? Quanto isso custa? (pp. 101–102)', 2);
      case 'com':
        return '<p class="ajuda">Que sinais acompanham a jogada, o que fica em sigilo e como a empresa se defende de ataques.</p>' +
          texto('com.sinais', 'Que sinais a jogada vai mandar, e por qual meio?', 'Um anúncio conciliador? Silêncio? (Capítulo 4)', 2) +
          texto('com.focal', 'Há um ponto focal que a jogada respeita ou rompe?', 'Uma referência evidente de preço, território ou produto (p. 106).', 2) +
          texto('com.sigilo', 'O que deve ficar em sigilo, e até quando?', 'p. 107', 2) +
          texto('com.disciplina', 'Se um rival romper o equilíbrio, qual será a resposta?', 'Disciplina dirigida ao agressor (p. 99).', 2) +
          texto('com.base', 'Como negar a base a um entrante ou atacante?', 'Contratos, pacotes, serviço, fidelidade antes do ataque (pp. 99–100).', 2) +
          escolha('com.limites', 'Limites legais combinados com a equipe', { sim: 'Sim: toda decisão é só nossa; nada de combinar preços, clientes, regiões ou capacidade com concorrentes' });
      case 'rel':
        return '<p class="ajuda">Confira o resumo. Você pode imprimir ou salvar em PDF, baixar o texto ou copiar para colar em outro documento.</p>' +
          '<div class="mod-fim-acoes" style="margin:0 0 1rem"><button type="button" class="btn btn-prim" data-acao-rel="imprimir">Imprimir / salvar PDF</button>' +
          '<button type="button" class="btn btn-sec" data-acao-rel="baixar">Baixar texto (.md)</button><button type="button" class="btn btn-sec" data-acao-rel="copiar">Copiar texto</button></div>' +
          '<div class="relatorio-area"><div class="relatorio">' + relatorioHTML() + '</div></div>';
    }
    return '';
  }

  function pintarLeituras() {
    var m = raiz.querySelector('[data-medidores]'), d = dados();
    if (m) {
      var tipo = m.getAttribute('data-medidores'), i = selAtual(), j = i >= 0 ? lista()[i] : null, x;
      if (tipo === 'inst') {
        var a = indice(INST, pegar(d, 'inst.cond')), b = indice(ESTAB, pegar(d, 'inst.estab'));
        m.innerHTML = linhaMedidor('Pressão para a guerra', a.v, 'var(--laranja)') + linhaMedidor('Freios', b.v, 'var(--azul-graf)') +
          (leituraInst() ? '<p class="fonte-ref" data-leitura-inst style="margin-top:0.3rem !important">' + leituraInst() + '</p>' : '');
      } else if (tipo === 'lag' && j) {
        x = lag(j);
        m.innerHTML = linhaMedidor('Demora', x.v, 'var(--azul-graf)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + x.n + ' de ' + x.total + ' fontes avaliadas. 0% = resposta imediata; 100% = resposta muito lenta.</p>';
      } else if (tipo === 'dura' && j) {
        x = dura(j);
        m.innerHTML = linhaMedidor('Dureza', x.v, 'var(--laranja)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + x.n + ' de ' + x.total + ' pistas avaliadas. 0% = resposta branda; 100% = resposta muito dura.</p>';
      } else if (tipo === 'comp') {
        x = indice(BLOCOS, pegar(d, 'comp.blocos'));
        m.innerHTML = linhaMedidor('Credibilidade', x.v, 'var(--azul-graf)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + x.n + ' de ' + x.total + ' blocos avaliados. Um bloco fraco derruba o compromisso inteiro: veja qual reforçar.</p>';
      }
    }
    var mp = raiz.querySelector('[data-mapa]');
    if (mp) mp.innerHTML = htmlMapa();
  }

  /* ---------- relatório ---------- */
  function relatorioHTML() {
    var d = dados(), h = '';
    function bloco(t, v) { return v ? '<p><strong>' + t + ':</strong> ' + esc(v).replace(/\n/g, '<br>') + '</p>' : ''; }
    function op(mapaOps, v) { return v && mapaOps[v] ? mapaOps[v] : ''; }
    h += '<h5>Plano de movimento diante de ' + esc(d.concorrente || 'Concorrente') + '</h5>';
    h += '<p class="fonte-ref">Planejamento de jogada competitiva com base no Cap. 5 de Competitive Strategy (Porter, 1980)' + (d.empresa ? ', do ponto de vista de ' + esc(d.empresa) : '') + '. Gerado em ' + new Date().toLocaleDateString('pt-BR') + '.</p>';
    h += bloco('Indústria', d.industria) + bloco('Objetivo', d.objetivo);
    var b = d.base || {};
    if (Object.keys(b).some(function (k) { return b[k]; }) || d.sinais) {
      h += '<h5>O concorrente</h5>' + bloco('Metas', b.metas) + bloco('Hipóteses', b.hipoteses) + bloco('Botões quentes', b.botoes) +
        bloco('Melhor e pior área', b.capacidades) + bloco('O que os sinais dizem', d.sinais);
    }
    var ins = d.inst || {}, a = indice(INST, ins.cond), e = indice(ESTAB, ins.estab);
    if (a.n || e.n || ins.leitura) {
      h += '<h5>Instabilidade da indústria</h5>' + bloco('Pressão para a guerra', a.n ? pct(a.v) : '') + bloco('Freios', e.n ? pct(e.v) : '') +
        bloco('Leitura sugerida', leituraInst()) + bloco('Nossa leitura', ins.leitura);
    }
    var l = lista();
    if (l.length) {
      h += '<h5>Jogadas em estudo</h5><table><tr><th>Jogada</th><th>Tipo</th><th>Demora</th><th>Dureza</th><th>Quadrante</th><th>Leitura</th></tr>' + l.map(function (j) {
        var lg = lag(j).v, du = dura(j).v, q = quadrante(lg, du);
        return '<tr><td>' + esc(j.nome || '') + '</td><td>' + op(TIPOS, j.tipo) + '</td><td>' + pct(lg) + '</td><td>' + pct(du) + '</td><td>' + (q ? QUAD[q][0] : '') +
          '</td><td>' + esc(j.leitura || '') + (j.influenciar ? (j.leitura ? ' ' : '') + 'Para aumentar a demora: ' + esc(j.influenciar) : '') + '</td></tr>';
      }).join('') + '</table>';
    }
    var mp = d.mapa || {}, ix = parseInt(mp.escolhida, 10);
    if (ix >= 0 && ix < l.length) h += bloco('Jogada escolhida', l[ix].nome || 'Jogada ' + (ix + 1));
    h += bloco('Por quê', mp.porque);
    var c = d.comp || {}, cb = indice(BLOCOS, c.blocos);
    if (c.tipo || cb.n || c.como || c.falha) {
      var nb = { 2: 'Sim', 1: 'Em parte', 0: 'Não' }, bl = c.blocos || {};
      h += '<h5>Compromisso</h5>' + bloco('Tipo', op(COMP, c.tipo)) + bloco('Credibilidade', cb.n ? pct(cb.v) : '');
      var tem = BLOCOS.filter(function (x) { return bl[x[0]] != null; });
      if (tem.length) h += '<table><tr><th>Bloco</th><th>Avaliação</th></tr>' + tem.map(function (x) { return '<tr><td>' + x[1] + '</td><td>' + nb[bl[x[0]]] + '</td></tr>'; }).join('') + '</table>';
      h += bloco('Como vamos nos comprometer', c.como) + bloco('Se o concorrente pagar para ver', c.falha);
    }
    var co = d.com || {};
    if (Object.keys(co).some(function (k) { return co[k]; })) {
      h += '<h5>Comunicação e defesa</h5>' + bloco('Sinais que vamos mandar', co.sinais) + bloco('Ponto focal', co.focal) + bloco('Sigilo', co.sigilo) +
        bloco('Resposta a quem romper o equilíbrio', co.disciplina) + bloco('Negar a base', co.base) +
        (co.limites === 'sim' ? bloco('Limites', 'combinado com a equipe: toda decisão é só nossa; nada de combinar preços, clientes, regiões ou capacidade com concorrentes') : '');
    }
    return h;
  }
  function relatorioTexto() {
    var div = document.createElement('div'); div.innerHTML = relatorioHTML();
    var out = [];
    Array.prototype.forEach.call(div.childNodes, function (n) {
      if (n.nodeType !== 1) return;
      if (n.tagName === 'H5') out.push('\n## ' + n.textContent.trim() + '\n');
      else if (n.tagName === 'TABLE') {
        var rows = Array.prototype.map.call(n.rows, function (r) { return '| ' + Array.prototype.map.call(r.cells, function (c) { return c.textContent.replace(/\s*\n\s*/g, ' / ').replace(/\|/g, '/').trim(); }).join(' | ') + ' |'; });
        if (rows.length) rows.splice(1, 0, '|' + Array(n.rows[0].cells.length + 1).join(' --- |'));
        out.push(rows.join('\n') + '\n');
      } else out.push(n.textContent.trim() + '\n');
    });
    return '# Plano de movimento competitivo\n' + out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* ---------- exemplo: a Padaria Bom Grão escolhe uma jogada diante do Supermercado Central (continua o caso dos Caps. 1 a 4) ---------- */
  function exemplo() {
    return {
      empresa: 'Padaria Bom Grão (exemplo)', concorrente: 'Seção de padaria do Supermercado Central',
      industria: 'Padarias e confeitarias que atendem o bairro, incluindo as seções de padaria dos supermercados próximos.',
      objetivo: 'Crescer em encomendas e atender empresas do bairro sem provocar uma guerra de preços com a rede.',
      base: {
        metas: 'A rede quer que a padaria traga clientes todas as manhãs (pão francês barato) e, agora, que venda mais itens de margem maior.',
        hipoteses: 'Acredita que cliente de padaria compra por conveniência e preço, e que encomenda personalizada dá mais trabalho do que lucro.',
        botoes: 'O preço do pão francês e o movimento da loja pela manhã.',
        capacidades: 'Melhor em preço do pão e fluxo de clientes; pior em personalização e entrega.'
      },
      sinais: 'Os sinais confirmam a linha de base: a rede quer vender encomendas, mas de bolos padronizados. O bolo de pote parece um aviso, não o início de uma guerra.',
      inst: {
        cond: { numero: 1, equil: 0, padrao: 1, fixos: 1, cresc: 2, metas: 2, apostas: 1, segm: 1 },
        estab: { contin: 1, areas: 0, lig: 0, info: 1 },
        leitura: 'O mercado do bairro cresce pouco e a rede e a padaria têm metas muito diferentes. Há poucos freios: nos enfrentamos só aqui. Uma jogada no preço do pão seria arriscada.'
      },
      jogadas: [
        { nome: 'Ampliar encomendas personalizadas e coffee break com entrega para empresas', tipo: 'naoamea3',
          lag: { percep: 2, montar: 2, pontual: 1, metas: 2 }, dura: { provavel: 0, eficaz: 1, dura: 0, escalada: 0 },
          influenciar: 'vender direto às empresas, sem anúncio no bairro.',
          leitura: 'A rede acha a personalização pouco lucrativa e teria de montar entrega. Mesmo se reagir, a resposta seria fraca.' },
        { nome: 'Baixar 10% o preço do pão francês', tipo: 'ameaca',
          lag: { percep: 0, montar: 0, pontual: 1, metas: 0 }, dura: { provavel: 2, eficaz: 2, dura: 2, escalada: 2 },
          influenciar: '', leitura: 'Atinge o botão quente da rede, que responde no dia seguinte e tem muito mais fôlego. Descartar.' },
        { nome: 'Lançar um bolo de pote próprio, mais barato, contra o da rede', tipo: 'defesa',
          lag: { percep: 1, montar: 0, pontual: 1, metas: 1 }, dura: { provavel: 1, eficaz: 1, dura: 0, escalada: 1 },
          influenciar: '', leitura: 'Resposta ao aviso da rede. Ganho pequeno, mas mostra que vamos defender as encomendas.' }
      ],
      sel: 0,
      mapa: { escolhida: '0', porque: 'É a única jogada na janela de oportunidade: a rede demora a perceber e a responder, e a resposta seria branda. O corte no pão fica descartado. O bolo de pote só entra se a rede divulgar o dela.' },
      comp: {
        tipo: 'manter', blocos: { mecanismos: 1, intencao: 2, recuar: 2, detectar: 1 },
        como: 'Contratos mensais de coffee break com empresas do bairro e um forno novo comprado, não alugado.',
        falha: 'Se a rede lançar entrega para empresas, mantemos: os contratos e o forno já estão pagos, e a personalização é o que a rede não faz.'
      },
      com: {
        sinais: 'Divulgar o cardápio de encomendas direto às empresas, sem falar do preço do pão.',
        focal: 'O preço do pão francês no bairro é um ponto focal: não mexer nele.',
        sigilo: 'Não comentar o plano com fornecedores comuns até os primeiros contratos estarem assinados.',
        disciplina: 'Se a rede atacar as encomendas com preço, responder com serviço e prazo, não com preço do pão.',
        base: 'Fechar contratos com as empresas do bairro antes que a franquia de confeitaria de outra cidade chegue.',
        limites: 'sim'
      }
    };
  }

  /* ---------- desenho ---------- */
  function feito(id) {
    var d = dados(), l = lista();
    function algum(o) { return !!(o && Object.keys(o).some(function (k) { return o[k] && typeof o[k] !== 'object'; })); }
    if (id === 'base') return !!(d.concorrente && (algum(d.base) || d.objetivo));
    if (id === 'inst') return indice(INST, pegar(d, 'inst.cond')).n >= 4;
    if (id === 'jog') return l.some(function (j) { return j.nome; });
    if (id === 'lag') return l.some(function (j) { return lag(j).n >= 2; });
    if (id === 'dura') return l.some(function (j) { return dura(j).n >= 2; });
    if (id === 'mapa') return !!(pegar(d, 'mapa.escolhida') || pegar(d, 'mapa.porque'));
    if (id === 'comp') return !!(pegar(d, 'comp.tipo') || pegar(d, 'comp.como'));
    if (id === 'com') return !!(pegar(d, 'com.sinais') || pegar(d, 'com.limites'));
    return false;
  }
  function desenharBarra() {
    raiz.querySelector('[data-mov-sel]').innerHTML = BD.lista.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === BD.atual ? ' selected' : '') + '>' + esc(x.nome || 'Sem nome') + '</option>';
    }).join('');
  }
  function desenharPassos() {
    raiz.querySelector('[data-passos]').innerHTML = PASSOS.map(function (p, i) {
      return '<button type="button" data-ir="' + i + '" class="' + (i === passo ? 'on ' : '') + (feito(p.id) ? 'feito' : '') + '"' + (i === passo ? ' aria-current="step"' : '') + '><i>' + (i + 1) + '</i>' + p.t + '</button>';
    }).join('');
  }
  function desenhar() {
    desenharBarra(); desenharPassos();
    var p = PASSOS[passo];
    raiz.querySelector('[data-passo]').innerHTML = '<div class="dp-cab"><small>Passo ' + (passo + 1) + ' de ' + PASSOS.length + '</small><h4>' + p.t + '</h4></div>' +
      '<div class="dp-corpo">' + htmlPasso(p.id) + '</div>' +
      '<div class="dp-rodape"><button type="button" class="btn btn-sec" data-ir="' + (passo - 1) + '"' + (passo === 0 ? ' disabled style="visibility:hidden"' : '') + '>◂ ' + (passo > 0 ? PASSOS[passo - 1].t : '') + '</button>' +
      (passo < PASSOS.length - 1 ? '<button type="button" class="btn btn-prim" data-ir="' + (passo + 1) + '">' + PASSOS[passo + 1].t + ' ▸</button>' : '') + '</div>';
    pintarLeituras();
  }

  function iniciar() {
    raiz = document.getElementById('movim');
    if (!raiz) return;
    carregar();
    raiz.innerHTML =
      '<div class="diag-barra"><label for="mov-sel">Plano</label><select class="campo" id="mov-sel" data-mov-sel style="width:auto;flex:1;min-width:180px"></select>' +
      '<button type="button" class="btn btn-sec" data-acao="novo">+ Novo</button><button type="button" class="btn btn-sec" data-acao="duplicar">Duplicar</button>' +
      '<button type="button" class="btn btn-sec" data-acao="exemplo">Carregar exemplo</button><button type="button" class="btn btn-sec" data-acao="excluir" style="color:var(--laranja-ink)">Excluir</button></div>' +
      '<nav class="diag-passos" data-passos aria-label="Passos do plano de movimento"></nav><div class="diag-passo" data-passo></div>';
    desenhar();

    var tmr;
    function aoEditar(e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      if (k.indexOf('jogadas.') === 0) lista();
      por(dados(), k, e.target.value);
      if (k === 'concorrente' || k === 'empresa') { atual().nome = nomeAnalise(dados()); desenharBarra(); }
      clearTimeout(tmr); tmr = setTimeout(function () { gravar(); desenharPassos(); pintarLeituras(); }, 350);
    }
    raiz.addEventListener('input', aoEditar);
    raiz.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-mov-sel')) { BD.atual = e.target.value; passo = 0; gravar(); desenhar(); return; }
      if (e.target.hasAttribute('data-sel-jogada')) { dados().sel = parseInt(e.target.value, 10) || 0; gravar(); desenhar(); return; }
      if (e.target.tagName === 'SELECT') aoEditar(e);
    });
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      var d = dados();
      if (b.hasAttribute('data-ir')) { var n = parseInt(b.getAttribute('data-ir'), 10); if (n >= 0 && n < PASSOS.length) { passo = n; desenhar(); raiz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } return; }
      if (b.hasAttribute('data-item')) {
        var cam = b.getAttribute('data-item') + '.' + b.getAttribute('data-id'), val = Number(b.getAttribute('data-val'));
        if (cam.indexOf('jogadas.') === 0) lista();
        por(d, cam, pegar(d, cam) === val ? null : val);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x === b && pegar(d, cam) != null; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); pintarLeituras(); desenharPassos(); return;
      }
      if (b.hasAttribute('data-esc')) {
        var c = b.getAttribute('data-esc'), v = b.getAttribute('data-v');
        por(d, c, pegar(d, c) === v ? null : v);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-v') === pegar(d, c); x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); desenharPassos(); pintarLeituras(); return;
      }
      var acao = b.getAttribute('data-acao');
      if (acao === 'importar') {
        var sel = raiz.querySelector('#k-imp'), src = leiturasCap4().filter(function (x) { return x.id === sel.value; })[0];
        if (!src) return;
        var dd = src.dados || {};
        if (dd.empresa) d.empresa = dd.empresa;
        if (dd.concorrente) d.concorrente = dd.concorrente;
        if (dd.industria) d.industria = dd.industria;
        d.base = d.base || {};
        ['metas', 'hipoteses', 'botoes', 'capacidades'].forEach(function (k) { var v = pegar(dd, 'base.' + k); if (v) d.base[k] = v; });
        var sp = pegar(dd, 'mapa.padrao'), ra = pegar(dd, 'resp.acao');
        if (sp || ra) d.sinais = [sp, ra ? 'Resposta já definida: ' + ra : ''].filter(function (x) { return x; }).join(' ');
        d.origem = src.id; atual().nome = nomeAnalise(d);
        gravar(); desenhar(); EC.aviso('Ponto de partida importado da leitura de sinais do Capítulo 4.');
      } else if (acao === 'add-jogada') {
        lista().push({ nome: '' }); d.sel = lista().length - 1; gravar(); desenhar();
        var ins = raiz.querySelectorAll('.mov-linha .det-t > input'); if (ins.length) ins[ins.length - 1].focus();
      } else if (acao === 'del-jogada') {
        var ri = parseInt(b.getAttribute('data-i'), 10);
        lista().splice(ri, 1); d.sel = 0;
        if (d.mapa && d.mapa.escolhida != null && d.mapa.escolhida !== '') {
          var ei = parseInt(d.mapa.escolhida, 10);
          d.mapa.escolhida = ei === ri ? '' : (ei > ri ? String(ei - 1) : d.mapa.escolhida);
        }
        gravar(); desenhar();
      } else if (acao === 'novo') {
        var nome = prompt('Nome do concorrente para o novo plano de movimento:', ''); if (nome == null) return;
        var base = { concorrente: nome.trim() || 'Novo concorrente' };
        ['empresa', 'industria'].forEach(function (k) { if (d[k]) base[k] = d[k]; });
        novo(nomeAnalise(base), false, base); desenhar(); EC.aviso('Novo plano criado.');
      } else if (acao === 'duplicar') { var cp = JSON.parse(JSON.stringify(d)); cp.concorrente = (cp.concorrente || 'Concorrente') + ' (cópia)'; novo(nomeAnalise(cp), false, cp); desenhar(); EC.aviso('Cópia criada.'); }
      else if (acao === 'exemplo') { var ex = exemplo(); novo(nomeAnalise(ex), false, ex); desenhar(); EC.aviso('Exemplo carregado como um plano novo.'); }
      else if (acao === 'excluir') {
        if (!confirm('Excluir o plano "' + (atual().nome || '') + '"? Esta ação não pode ser desfeita.')) return;
        BD.lista = BD.lista.filter(function (x) { return x.id !== BD.atual; });
        if (!BD.lista.length) novo('Plano 1', true);
        BD.atual = BD.lista[0].id; passo = 0; gravar(); desenhar();
      }
      var r = b.getAttribute('data-acao-rel');
      if (r === 'imprimir') {
        document.body.classList.add('imprimir-relatorio'); window.print();
        setTimeout(function () { document.body.classList.remove('imprimir-relatorio'); }, 500);
      } else if (r === 'baixar') {
        EC.baixar('movimento-' + (d.concorrente || 'plano').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md', relatorioTexto(), 'text/markdown;charset=utf-8');
      } else if (r === 'copiar') {
        if (navigator.clipboard) navigator.clipboard.writeText(relatorioTexto()).then(function () { EC.aviso('Texto copiado.'); }, function () { EC.aviso('Não foi possível copiar; use "Baixar texto".'); });
      }
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('imprimir-relatorio'); });
  }

  window.MOV = { mapa: function () { return mapa(); }, relatorioTexto: function () { return relatorioTexto(); } };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
