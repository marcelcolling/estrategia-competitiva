/* =========================================================
   Manual de aplicação do Cap. 2: escolha da estratégia genérica.
   Tudo fica no navegador.
   Chave: ec_v1::estrategias = { atual, lista:[{id,nome,criado,atualizado,dados}] }
   Pode importar a indústria e as forças de um diagnóstico do Cap. 1 (ec_v1::diagnosticos).
   ========================================================= */
(function () {
  'use strict';
  var EC = window.EC;

  var ESTR = {
    custo: 'Liderança no custo total',
    dif: 'Diferenciação',
    'enf-custo': 'Enfoque com custo menor no segmento',
    'enf-dif': 'Enfoque com diferenciação no segmento'
  };
  var FORCAS = [
    { id: 'ent', nome: 'Ameaça de entrada' }, { id: 'riv', nome: 'Rivalidade entre os concorrentes' },
    { id: 'sub', nome: 'Ameaça de substitutos' }, { id: 'comp', nome: 'Poder dos compradores' },
    { id: 'forn', nome: 'Poder dos fornecedores' }
  ];
  var NIVEL = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
  var RISCO = { b: 'Baixo', m: 'Médio', a: 'Alto' };

  /* ---------- itens (redação nossa; páginas do livro) ----------
     cada item: [id, título, ajuda, [[rótulo, valor, tom], ...]]   tom: bom | medio | ruim  */
  var SIM = [['Sim, claramente', 2, 'bom'], ['Em parte', 1, 'medio'], ['Não', 0, 'ruim']];
  var VANT = {
    custo: [
      ['unit', 'Custo unitário comparado ao dos principais concorrentes', 'Considere o custo total por unidade entregue, e não só o de produção.', [['Menor que o de todos', 2, 'bom'], ['Parecido', 1, 'medio'], ['Maior', 0, 'ruim']]],
      ['escala', 'Volume para diluir custos', 'Participação de mercado, escala de produção e de compras, linha de produtos relacionados que divide custos (p. 36).', [['Alto', 2, 'bom'], ['Médio', 1, 'medio'], ['Baixo', 0, 'ruim']]],
      ['insumo', 'Acesso favorável a insumos', 'Matérias-primas, fornecedores ou localização em condições que os rivais não têm.', SIM],
      ['proj', 'Oferta pensada para custar pouco', 'Produtos ou serviços projetados para produzir e entregar com facilidade, sem enfeites que o cliente não valoriza.', SIM],
      ['exp', 'Aprendizado acumulado que reduz custos', 'E que os rivais não copiam com facilidade (lembre do módulo 3.5 do Capítulo 1).', SIM],
      ['ctrl', 'Disciplina de custos', 'Controle de custos e de despesas gerais, sem clientes marginais que custam mais do que rendem (p. 35).', SIM],
      ['reinv', 'Capacidade de reinvestir', 'Margem e acesso a capital para modernizar equipamentos e processos antes dos rivais (p. 36).', SIM]
    ],
    sing: [
      ['percep', 'Algo na oferta é visto como único', 'Pelos clientes da indústria como um todo, e não só por um grupo (p. 37).', SIM],
      ['premio', 'Clientes pagam mais por isso', 'Preço acima do dos concorrentes sem perder os clientes que importam.', SIM],
      ['dims', 'Em quantas dimensões a empresa se diferencia', 'Marca ou design, tecnologia, características do produto, atendimento, rede de revenda ou outras (p. 37).', [['Várias', 2, 'bom'], ['Uma', 1, 'medio'], ['Nenhuma', 0, 'ruim']]],
      ['leal', 'Lealdade e baixa sensibilidade a preço', 'Clientes voltam e não trocam por um desconto pequeno.', SIM],
      ['imit', 'Difícil de imitar', 'Os concorrentes levariam tempo ou gastariam muito para oferecer o mesmo.', SIM]
    ]
  };
  var REQ = {
    custo: [
      ['capital', 'Investimento contínuo e acesso a capital'], ['proc', 'Engenharia e melhoria de processos'],
      ['superv', 'Acompanhamento próximo da produtividade do trabalho'], ['design', 'Produtos projetados para produzir com facilidade'],
      ['dist', 'Distribuição de baixo custo'], ['ctrlr', 'Controle rígido de custos, com relatórios frequentes e detalhados'],
      ['estr', 'Estrutura e responsabilidades bem definidas'], ['metas', 'Incentivos ligados a metas quantitativas estritas']
    ],
    dif: [
      ['mkt', 'Capacidade forte de marketing'], ['engp', 'Engenharia de produto'], ['criat', 'Criatividade'],
      ['pesq', 'Capacidade de pesquisa'], ['reput', 'Reputação em qualidade ou em tecnologia'],
      ['trad', 'Tradição na indústria ou combinação rara de habilidades vindas de outros negócios'],
      ['canais', 'Cooperação forte dos canais de venda'], ['coord', 'Coordenação estreita entre P&D, desenvolvimento de produto e marketing'],
      ['aval', 'Avaliação e incentivos qualitativos, e não só numéricos'], ['talentos', 'Ambiente que atrai profissionais qualificados e criativos']
    ]
  };
  var TEM = [['Temos', 2, 'bom'], ['Em parte', 1, 'medio'], ['Não temos', 0, 'ruim']];
  var MEIO = [
    ['vol', 'Perdemos os clientes de grande volume que exigem preço baixo, ou só os mantemos abrindo mão da margem', 'p. 41'],
    ['nata', 'Perdemos os clientes mais rentáveis para concorrentes diferenciados ou focados', 'p. 42'],
    ['semcusto', 'Não temos participação, investimento nem disposição para disputar pelo custo', 'p. 41'],
    ['semdif', 'Nada na nossa oferta é visto como único pelo conjunto dos clientes', 'p. 41'],
    ['semfoco', 'Não há um segmento que atendemos claramente melhor que os concorrentes amplos', 'p. 41'],
    ['cultura', 'Metas, incentivos e cultura puxam em direções opostas', 'p. 42'],
    ['vaivem', 'Nos últimos anos, a empresa alternou entre baixar preço e tentar se diferenciar', 'p. 42']
  ];
  var MEIO_OPS = [['Sim', 2, 'ruim'], ['Em parte', 1, 'medio'], ['Não', 0, 'bom']];
  var RISCOS = {
    geral: [
      ['nao', 'Não conseguir alcançar ou sustentar a estratégia'],
      ['erosao', 'A vantagem perder valor com a evolução da indústria']
    ],
    custo: [
      ['reinv', 'Peso de reinvestir sempre: modernizar, descartar ativos obsoletos, conter a variedade da linha'],
      ['tec', 'Mudança tecnológica que anula investimentos e aprendizado passados'],
      ['imita', 'Entrantes ou seguidores que aprendem barato, por imitação ou com instalações mais novas'],
      ['miopia', 'Atenção ao custo que impede ver mudanças necessárias no produto ou no marketing'],
      ['infl', 'Alta de custos que estreita a diferença de preço capaz de compensar a marca ou a diferenciação dos rivais']
    ],
    dif: [
      ['gap', 'Diferença de custo para os concorrentes de baixo custo grande demais para a lealdade segurar'],
      ['necess', 'Clientes mais experientes passam a precisar menos do que diferencia a empresa'],
      ['imitd', 'Imitação que reduz a diferenciação percebida, comum quando a indústria amadurece']
    ],
    enf: [
      ['gapf', 'Diferença de custo para os concorrentes amplos cresce e elimina a vantagem de atender um alvo estreito'],
      ['converge', 'O que o segmento quer passa a se parecer com o que o mercado todo quer'],
      ['subfoco', 'Concorrentes encontram submercados dentro do segmento e focam ainda mais']
    ]
  };
  var DEFESA = {
    custo: {
      ent: 'O custo baixo costuma vir de escala ou de vantagens de custo, que também são barreiras de entrada (p. 36).',
      riv: 'Com custo menor, a empresa ainda lucra quando a rivalidade já consumiu o lucro dos concorrentes.',
      sub: 'Custo baixo dá mais folga do que aos rivais para enfrentar o teto de preço imposto pelos substitutos.',
      comp: 'Compradores poderosos só conseguem empurrar o preço até o nível do segundo concorrente mais eficiente.',
      forn: 'Custo baixo dá flexibilidade para absorver aumentos nos preços dos insumos.'
    },
    dif: {
      ent: 'A lealdade dos clientes e a necessidade de superar a singularidade são barreiras para o entrante (p. 38).',
      riv: 'Lealdade à marca e menor sensibilidade a preço isolam a empresa da guerra competitiva.',
      sub: 'Clientes leais tendem a trocar menos pelo substituto do que os clientes dos rivais.',
      comp: 'O comprador não tem alternativa comparável e fica menos sensível a preço.',
      forn: 'Margens maiores dão fôlego para lidar com o poder dos fornecedores.'
    },
    enf: {
      ent: 'A especialização no alvo (custo ou diferenciação ali) protege como nas outras estratégias, só que num campo menor.',
      riv: 'Escolha um alvo em que os concorrentes sejam mais fracos (p. 39).',
      sub: 'Escolha um alvo pouco vulnerável a substitutos (p. 39).',
      comp: 'Atender melhor o alvo cria custos de mudança e reduz a sensibilidade a preço dentro dele.',
      forn: 'A mesma lógica do custo ou da diferenciação, aplicada ao segmento.'
    }
  };
  var PASSOS = [
    { id: 'base', t: 'Empresa e indústria' }, { id: 'alvo', t: 'Alvo estratégico' }, { id: 'vant', t: 'Fonte de vantagem' },
    { id: 'req', t: 'Requisitos' }, { id: 'meio', t: 'Preso no meio?' }, { id: 'esc', t: 'Escolha' },
    { id: 'def', t: 'Defesa contra as forças' }, { id: 'risc', t: 'Riscos' }, { id: 'plano', t: 'Plano' }, { id: 'rel', t: 'Relatório' }
  ];

  /* ---------- armazenamento ---------- */
  var BD, raiz, passo = 0;
  function carregar() {
    BD = EC.ler('estrategias', null);
    if (!BD || !Array.isArray(BD.lista)) BD = { atual: null, lista: [] };
    if (!BD.lista.length) novo('Minha empresa', true);
    if (!atual()) BD.atual = BD.lista[0].id;
  }
  function gravar() { var d = atual(); if (d) d.atualizado = new Date().toISOString(); EC.gravar('estrategias', BD); }
  function atual() { for (var i = 0; i < BD.lista.length; i++) if (BD.lista[i].id === BD.atual) return BD.lista[i]; return null; }
  function dados() { var d = atual(); if (!d.dados) d.dados = {}; return d.dados; }
  function novo(nome, silencioso, base) {
    var d = { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nome, criado: new Date().toISOString(), atualizado: new Date().toISOString(), dados: base || { empresa: nome } };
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

  /* ---------- cálculos ---------- */
  function indice(lista, resp) {
    var soma = 0, n = 0;
    lista.forEach(function (it) { var v = resp[it[0]]; if (v != null && v !== '') { soma += Number(v); n++; } });
    return n ? { v: soma / (2 * n), n: n, total: lista.length } : { v: null, n: 0, total: lista.length };
  }
  function vantagem() {
    var d = dados();
    return { custo: indice(VANT.custo, pegar(d, 'vant.custo') || {}), sing: indice(VANT.sing, pegar(d, 'vant.sing') || {}) };
  }
  function requisitos() {
    var r = pegar(dados(), 'req') || {};
    function f(lista) { return indice(lista.map(function (x) { return [x[0]]; }), r); }
    return { custo: f(REQ.custo), dif: f(REQ.dif) };
  }
  function meio() {
    var r = pegar(dados(), 'meio') || {};
    return indice(MEIO.map(function (x) { return [x[0]]; }), r);
  }
  function sugestao() {
    var d = dados(), v = vantagem(), q = requisitos(), seg = pegar(d, 'alvo.escopo') === 'segmento';
    if (v.custo.v == null && v.sing.v == null) return null;
    var c = v.custo.v || 0, s = v.sing.v || 0;
    var rc = q.custo.v == null ? null : q.custo.v, rd = q.dif.v == null ? null : q.dif.v;
    var lado = c > s + 0.1 ? 'custo' : (s > c + 0.1 ? 'dif' : (rc != null && rd != null && rc !== rd ? (rc > rd ? 'custo' : 'dif') : null));
    var forte = Math.max(c, s) >= 0.6;
    var txt;
    if (!forte) {
      txt = 'Nem o custo nem a singularidade aparecem como vantagem clara (' + pct(c) + ' e ' + pct(s) + '). É o retrato de quem corre o risco de ficar "preso no meio". ' +
        (seg ? 'Como você descreveu um segmento-alvo, o caminho mais provável é o enfoque: construir, ali, uma vantagem que não existe no mercado todo.' : 'Vale examinar se há um segmento em que a empresa poderia se destacar (enfoque).');
      return { estr: seg ? (lado === 'custo' ? 'enf-custo' : 'enf-dif') : null, txt: txt };
    }
    var e = seg ? (lado === 'custo' ? 'enf-custo' : 'enf-dif') : (lado || 'dif');
    if (!lado) e = seg ? 'enf-dif' : null;
    txt = 'Custo: ' + pct(c) + ' · singularidade: ' + pct(s) + (seg ? ' · alvo: um segmento.' : ' · alvo: a indústria toda.');
    if (e === 'custo' && !seg && (pegar(d, 'vant.custo.escala') != null && Number(pegar(d, 'vant.custo.escala')) < 2))
      txt += ' Atenção: a liderança no custo total costuma exigir participação alta, e o volume foi marcado abaixo de "Alto".';
    var rq = e && (e.indexOf('custo') >= 0 ? rc : rd);
    if (rq != null) txt += ' Requisitos dessa direção já presentes: ' + pct(rq) + '.';
    return { estr: e, txt: txt };
  }
  function pct(x) { return x == null ? '—' : Math.round(x * 100) + '%'; }
  function familia(e) { return !e ? null : (e.indexOf('enf') === 0 ? 'enf' : e); }

  /* ---------- formulário ---------- */
  function texto(c, rot, dica, linhas, ph) {
    var v = pegar(dados(), c) || '';
    return '<div class="campo-g"><label for="e-' + c + '">' + rot + (dica ? '<small>' + dica + '</small>' : '') + '</label>' +
      (linhas === 1 ? '<input class="campo" id="e-' + c + '" data-k="' + c + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">'
        : '<textarea class="campo" id="e-' + c + '" data-k="' + c + '" rows="' + (linhas || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v) + '</textarea>') + '</div>';
  }
  function escolha(c, rot, ops) {
    var v = pegar(dados(), c);
    return '<div class="campo-g"><label>' + rot + '</label><div class="escolha" role="group">' + Object.keys(ops).map(function (k) {
      return '<button type="button" data-esc="' + c + '" data-v="' + k + '" class="' + (v === k ? 'on' : '') + '" aria-pressed="' + (v === k) + '">' + ops[k] + '</button>';
    }).join('') + '</div></div>';
  }
  function itens(base, lista, opsPadrao, comNota) {
    var r = pegar(dados(), base) || {}, notas = pegar(dados(), base + '_notas') || {};
    return lista.map(function (it) {
      var ops = it[3] || opsPadrao, v = r[it[0]];
      return '<div class="det"><div class="det-t">' + esc(it[1]) + (it[2] ? '<small>' + esc(it[2]) + '</small>' : '') + '</div><div class="det-ops" role="group" aria-label="' + esc(it[1]) + '">' +
        ops.map(function (op) {
          var on = v != null && String(v) === String(op[1]);
          return '<button type="button" data-item="' + base + '" data-id="' + it[0] + '" data-val="' + op[1] + '" data-tom="' + op[2] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(op[0]) + '</button>';
        }).join('') + '</div>' +
        (comNota ? '<div class="det-nota"><input class="campo" data-k="' + base + '_notas.' + it[0] + '" value="' + esc(notas[it[0]] || '') + '" placeholder="Evidência (opcional)"></div>' : '') + '</div>';
    }).join('');
  }
  function linhaMedidor(rot, x, cor) {
    return '<div class="sg-linha"><span>' + rot + '</span><span class="trilho">' + (x == null ? '' : '<span style="width:' + Math.max(3, x * 100) + '%;background:' + cor + '"></span>') + '</span><b>' + pct(x) + '</b></div>';
  }

  function diagnosticosCap1() {
    var bd = EC.ler('diagnosticos', null);
    return bd && Array.isArray(bd.lista) ? bd.lista : [];
  }
  function nivelDiag(dd, fid) {
    var f = pegar(dd, 'forcas.' + fid) || {};
    if (f.final) return f.final;
    var det = f.det || {}, soma = 0, n = 0;
    Object.keys(det).forEach(function (k) { var v = det[k]; if (v !== 'x' && v != null && v !== '') { soma += Number(v); n++; } });
    if (!n) return null;
    var m = soma / n; return m >= 0.34 ? 'alta' : (m <= -0.34 ? 'baixa' : 'media');
  }

  /* ---------- passos ---------- */
  function htmlPasso(id) {
    var d = dados(), e = pegar(d, 'escolha.estr'), fam = familia(e);
    switch (id) {
      case 'base':
        var diags = diagnosticosCap1();
        return '<p class="ajuda">A escolha da estratégia parte da análise da indústria (Capítulo 1). Se você já fez o diagnóstico das cinco forças neste navegador, importe a indústria e a avaliação das forças. Se não, preencha o essencial aqui.</p>' +
          (diags.length ? '<div class="diag-barra" style="margin-bottom:1rem"><label for="e-imp">Diagnóstico do Cap. 1</label><select class="campo" id="e-imp" style="width:auto;flex:1;min-width:180px">' +
            diags.map(function (x) { return '<option value="' + x.id + '">' + esc(x.nome || 'Sem nome') + '</option>'; }).join('') +
            '</select><button type="button" class="btn btn-sec" data-acao="importar">Importar</button></div>' : '<p class="vazio">Nenhum diagnóstico do Capítulo 1 neste navegador. Você pode fazer um depois e importar.</p>') +
          '<div class="campos-2">' + texto('empresa', 'Empresa (nome desta análise)', '', 1, 'Ex.: Padaria Bom Grão') + texto('unidade', 'Unidade de negócio', '', 1) + '</div>' +
          texto('industria', 'Qual é a indústria?', 'O grupo de empresas que oferecem substitutos próximos.', 2) +
          '<div class="campo-g"><label>Intensidade das cinco forças<small>Importadas do diagnóstico ou marcadas aqui. Elas mostram contra o que a estratégia precisa defender a empresa.</small></label></div>' +
          FORCAS.map(function (f) { return escolha('forcas.' + f.id, f.nome, NIVEL); }).join('') +
          texto('valor', 'O que os clientes da indústria mais valorizam?', 'E em que eles diferem entre si: isso alimenta as escolhas de diferenciação e de enfoque.', 3);
      case 'alvo':
        return '<p class="ajuda">O primeiro eixo da Figura 2-1 (p. 39) é o <strong>alvo estratégico</strong>: a indústria inteira ou só um segmento. O enfoque pode recair sobre um grupo de compradores, uma parte da linha de produtos ou um mercado geográfico (p. 38).</p>' +
          escolha('alvo.escopo', 'Para quem a empresa compete?', { industria: 'A indústria inteira', segmento: 'Um segmento específico' }) +
          escolha('alvo.tipo', 'Se for um segmento, de que tipo?', { compradores: 'Grupo de compradores', produto: 'Parte da linha de produtos', geografia: 'Mercado geográfico', comb: 'Combinação' }) +
          texto('alvo.segmento', 'Descreva o segmento', 'Quem são, o que compram, onde estão.', 2) +
          texto('alvo.diferenca', 'O que torna esse segmento diferente do mercado como um todo?', 'Necessidades diferentes (base para diferenciar) ou um jeito de atender que custa menos (base para custo). Sem diferença real, o enfoque não se sustenta.', 3) +
          texto('alvo.amplos', 'Como os concorrentes amplos atendem esse segmento hoje?', 'Se eles já atendem bem, o espaço para o enfoque é pequeno.', 2);
      case 'vant':
        return '<p class="ajuda">O segundo eixo da Figura 2-1 é a <strong>vantagem estratégica</strong>: posição de baixo custo ou singularidade percebida pelo cliente. Responda pensando nos concorrentes que disputam os mesmos clientes. Se o alvo é um segmento, compare dentro dele.</p>' +
          '<h5 style="margin:0.6rem 0 0.2rem">Posição de custo</h5>' + itens('vant.custo', VANT.custo, null, true) +
          '<h5 style="margin:1.2rem 0 0.2rem">Singularidade percebida</h5>' + itens('vant.sing', VANT.sing, null, true) +
          '<div class="sintese-graf" data-medidores="vant"></div>';
      case 'req':
        return '<p class="ajuda">Cada estratégia pede recursos, habilidades e arranjos organizacionais diferentes (pp. 40–41). No enfoque, vale a combinação dirigida ao alvo: use a lista da direção (custo ou diferenciação) que o enfoque vai seguir.</p>' +
          '<h5 style="margin:0.6rem 0 0.2rem">Para a liderança no custo</h5>' + itens('req', REQ.custo.map(function (x) { return [x[0], x[1], '']; }), TEM) +
          '<h5 style="margin:1.2rem 0 0.2rem">Para a diferenciação</h5>' + itens('req', REQ.dif.map(function (x) { return [x[0], x[1], '']; }), TEM) +
          '<div class="sintese-graf" data-medidores="req"></div>' +
          texto('reqNota', 'Que estilo de liderança e de cultura a empresa tem hoje?', 'Porter observa que as estratégias atraem pessoas diferentes e pedem estilos de liderança e culturas diferentes (p. 41).', 2);
      case 'meio':
        return '<p class="ajuda">Sinais de que a empresa está "presa no meio" (pp. 41–42): sem a participação para jogar pelo custo, sem a diferenciação para dispensar o custo baixo e sem um foco que crie uma das duas num campo menor.</p>' +
          itens('meio', MEIO.map(function (x) { return [x[0], x[1], 'Livro: ' + x[2]]; }), MEIO_OPS) +
          '<div class="sugestao" data-meio></div>' +
          texto('meioNota', 'Se houver sinais, qual decisão fundamental se impõe?', 'Porter: buscar custo ou ao menos paridade de custo (investindo para modernizar), ou orientar-se para um alvo (enfoque), ou criar singularidade (diferenciação). As duas últimas podem significar encolher (p. 42).', 3);
      case 'esc':
        var s = sugestao();
        return '<p class="ajuda">Para Porter, a escolha deve recair sobre a estratégia que melhor aproveita as forças da empresa e que os concorrentes têm mais dificuldade de replicar (p. 44). A sugestão abaixo só junta as suas respostas: a decisão é sua.</p>' +
          '<div class="sugestao"><div><p><strong>Leitura sugerida: ' + (s && s.estr ? ESTR[s.estr] : 'sem direção clara') + '</strong></p><p>' + (s ? esc(s.txt) : 'Responda ao passo "Fonte de vantagem" para ver uma sugestão.') + '</p></div></div>' +
          escolha('escolha.estr', 'Estratégia genérica escolhida', ESTR) +
          texto('escolha.porque', 'Por que esta, e não as outras?', 'Ligue a escolha às forças da indústria, ao alvo e às capacidades que você marcou.', 3) +
          texto('escolha.replicar', 'Por que os concorrentes teriam dificuldade de replicar?', 'Ativos, aprendizado, reputação, relações ou escolhas que eles não querem ou não podem fazer.', 2) +
          texto('escolha.renuncia', 'Do que a empresa vai abrir mão?', 'Clientes, produtos, volume ou margens que deixam de ser prioridade. O enfoque sempre limita a participação possível (p. 40).', 2);
      case 'def':
        if (!fam) return '<p class="vazio">Escolha a estratégia no passo anterior para ver como ela defende a empresa contra cada força.</p>';
        return '<p class="ajuda">Uma estratégia genérica só faz sentido se cria uma posição defensável contra as cinco forças (pp. 35–39). Para cada força, a lógica do livro aparece como ponto de partida; escreva como ela vale, ou não vale, para a sua empresa.</p>' +
          FORCAS.map(function (f) {
            var n = pegar(d, 'forcas.' + f.id);
            return '<div class="cartao" style="margin-bottom:0.9rem"><h5>' + f.nome + (n ? ' <span class="f-nivel f-' + n + '">' + NIVEL[n] + '</span>' : '') + '</h5>' +
              '<p class="fonte-ref" style="margin:0 0 0.5rem !important"><span class="selo selo-porter">Porter</span> ' + esc(DEFESA[fam][f.id]) + '</p>' +
              texto('defesa.' + f.id, 'Na sua empresa', '', 2) + '</div>';
          }).join('');
      case 'risc':
        if (!fam) return '<p class="vazio">Escolha a estratégia no passo "Escolha" para ver os riscos específicos dela.</p>';
        var lista = RISCOS.geral.concat(RISCOS[fam]);
        return '<p class="ajuda">Riscos da estratégia escolhida (pp. 44–46). Avalie cada um e anote o sinal de alerta que você vai acompanhar.</p>' +
          lista.map(function (r) {
            var v = pegar(d, 'riscos.' + r[0]);
            return '<div class="det"><div class="det-t">' + esc(r[1]) + '</div><div class="escolha" role="group">' + Object.keys(RISCO).map(function (k) {
              return '<button type="button" data-esc="riscos.' + r[0] + '" data-v="' + k + '" class="' + (v === k ? 'on' : '') + '" aria-pressed="' + (v === k) + '">' + RISCO[k] + '</button>';
            }).join('') + '</div><div class="det-nota"><input class="campo" data-k="riscosNota.' + r[0] + '" value="' + esc(pegar(d, 'riscosNota.' + r[0]) || '') + '" placeholder="Sinal de alerta a acompanhar"></div></div>';
          }).join('');
      case 'plano':
        return '<p class="ajuda">Porter descreve cada estratégia como um conjunto de <strong>políticas funcionais</strong> voltadas para o mesmo objetivo (p. 35). Escreva o que muda em cada área para a estratégia escolhida' + (e ? ' (' + ESTR[e].toLowerCase() + ')' : '') + '.</p>' +
          '<div class="campos-2">' + texto('plano.operacoes', 'Produção e operações', '', 3) + texto('plano.compras', 'Compras e fornecedores', '', 3) + '</div>' +
          '<div class="campos-2">' + texto('plano.produto', 'Produto, P&D e tecnologia', '', 3) + texto('plano.mercado', 'Marketing, vendas e canais', '', 3) + '</div>' +
          '<div class="campos-2">' + texto('plano.servico', 'Atendimento e serviço', '', 3) + texto('plano.org', 'Organização, controles e incentivos', 'Coerentes com a estratégia (pp. 40–41).', 3) + '</div>' +
          texto('plano.indicadores', 'Indicadores para acompanhar', 'Ex.: custo unitário relativo, prêmio de preço, participação no segmento, retenção, margem por cliente.', 2) +
          texto('plano.prox', 'Prioridades e próximos passos', '', 3);
      case 'rel':
        return '<p class="ajuda">Confira o resumo. Você pode imprimir ou salvar em PDF, baixar o texto ou copiar para colar em outro documento.</p>' +
          '<div class="mod-fim-acoes" style="margin:0 0 1rem"><button type="button" class="btn btn-prim" data-acao-rel="imprimir">Imprimir / salvar PDF</button>' +
          '<button type="button" class="btn btn-sec" data-acao-rel="baixar">Baixar texto (.md)</button><button type="button" class="btn btn-sec" data-acao-rel="copiar">Copiar texto</button></div>' +
          '<div class="relatorio-area"><div class="relatorio">' + relatorioHTML() + '</div></div>';
    }
    return '';
  }

  function pintarMedidores() {
    var m = raiz.querySelector('[data-medidores]');
    if (m) {
      if (m.getAttribute('data-medidores') === 'vant') {
        var v = vantagem();
        m.innerHTML = linhaMedidor('Posição de custo', v.custo.v, 'var(--azul-graf)') + linhaMedidor('Singularidade', v.sing.v, 'var(--laranja)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">Média das respostas (0% a 100%). Uma vantagem clara costuma aparecer acima de 60%.</p>';
      } else {
        var q = requisitos();
        m.innerHTML = linhaMedidor('Requisitos de custo', q.custo.v, 'var(--azul-graf)') + linhaMedidor('Requisitos de diferenciação', q.dif.v, 'var(--laranja)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">Quanto dos requisitos de cada direção a empresa já tem.</p>';
      }
    }
    var mm = raiz.querySelector('[data-meio]');
    if (mm) {
      var x = meio();
      if (x.v == null) { mm.innerHTML = '<p>Responda aos itens para ver o grau de risco.</p>'; return; }
      var nivel = x.v >= 0.5 ? 'alto' : (x.v >= 0.25 ? 'moderado' : 'baixo');
      mm.innerHTML = '<div><p><strong>Risco de estar preso no meio: ' + nivel + '</strong></p><p>' + x.n + ' de ' + x.total + ' sinais avaliados</p></div>' +
        '<div class="medidor" title="Do risco baixo (verde) ao alto (laranja)"><i style="left:' + (x.v * 100) + '%"></i></div>';
    }
  }

  /* ---------- relatório ---------- */
  function relatorioHTML() {
    var d = dados(), h = '', e = pegar(d, 'escolha.estr'), fam = familia(e);
    function bloco(t, v) { return v ? '<p><strong>' + t + ':</strong> ' + esc(v).replace(/\n/g, '<br>') + '</p>' : ''; }
    h += '<h5>' + esc(d.empresa || 'Análise') + (d.unidade ? ' · ' + esc(d.unidade) : '') + '</h5>';
    h += '<p class="fonte-ref">Escolha da estratégia genérica com base no Cap. 2 de Competitive Strategy (Porter, 1980). Gerado em ' + new Date().toLocaleDateString('pt-BR') + '.</p>';
    h += bloco('Indústria', d.industria) + bloco('O que os clientes valorizam', d.valor);
    if (FORCAS.some(function (f) { return pegar(d, 'forcas.' + f.id); }))
      h += '<p><strong>Cinco forças:</strong> ' + FORCAS.map(function (f) { var n = pegar(d, 'forcas.' + f.id); return f.nome + ': ' + (n ? NIVEL[n].toLowerCase() : '—'); }).join('; ') + '.</p>';
    var a = d.alvo || {};
    h += '<h5>Alvo e vantagem</h5>' + bloco('Alvo estratégico', a.escopo === 'segmento' ? 'um segmento' : (a.escopo === 'industria' ? 'a indústria inteira' : '')) +
      bloco('Segmento', a.segmento) + bloco('O que o torna diferente', a.diferenca) + bloco('Como os concorrentes amplos o atendem', a.amplos);
    var v = vantagem(), q = requisitos(), m = meio();
    h += '<table><tr><th>Indicador</th><th>Resultado</th></tr><tr><td>Posição de custo</td><td>' + pct(v.custo.v) + '</td></tr><tr><td>Singularidade percebida</td><td>' + pct(v.sing.v) +
      '</td></tr><tr><td>Requisitos de custo presentes</td><td>' + pct(q.custo.v) + '</td></tr><tr><td>Requisitos de diferenciação presentes</td><td>' + pct(q.dif.v) +
      '</td></tr><tr><td>Sinais de "preso no meio"</td><td>' + pct(m.v) + '</td></tr></table>';
    h += bloco('Cultura e liderança hoje', d.reqNota) + bloco('Decisão diante dos sinais de "preso no meio"', d.meioNota);
    h += '<h5>Escolha</h5>' + bloco('Estratégia genérica', e ? ESTR[e] : '') + bloco('Por que esta', pegar(d, 'escolha.porque')) +
      bloco('Por que é difícil de replicar', pegar(d, 'escolha.replicar')) + bloco('Do que a empresa abre mão', pegar(d, 'escolha.renuncia'));
    var df = d.defesa || {};
    if (fam && FORCAS.some(function (f) { return df[f.id]; })) {
      h += '<h5>Defesa contra as cinco forças</h5><table><tr><th>Força</th><th>Como a estratégia defende a empresa</th></tr>' + FORCAS.map(function (f) {
        return '<tr><td>' + f.nome + '</td><td>' + esc(df[f.id] || '').replace(/\n/g, '<br>') + '</td></tr>';
      }).join('') + '</table>';
    }
    var rs = d.riscos || {}, rn = d.riscosNota || {};
    if (fam) {
      var lista = RISCOS.geral.concat(RISCOS[fam]).filter(function (r) { return rs[r[0]] || rn[r[0]]; });
      if (lista.length) h += '<h5>Riscos</h5><table><tr><th>Risco</th><th>Nível</th><th>Sinal de alerta</th></tr>' + lista.map(function (r) {
        return '<tr><td>' + esc(r[1]) + '</td><td>' + (rs[r[0]] ? RISCO[rs[r[0]]] : '—') + '</td><td>' + esc(rn[r[0]] || '') + '</td></tr>';
      }).join('') + '</table>';
    }
    var p = d.plano || {};
    if (Object.keys(p).some(function (k) { return p[k]; })) {
      h += '<h5>Plano</h5>' + bloco('Produção e operações', p.operacoes) + bloco('Compras e fornecedores', p.compras) + bloco('Produto, P&D e tecnologia', p.produto) +
        bloco('Marketing, vendas e canais', p.mercado) + bloco('Atendimento e serviço', p.servico) + bloco('Organização, controles e incentivos', p.org) +
        bloco('Indicadores', p.indicadores) + bloco('Prioridades e próximos passos', p.prox);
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
        var rows = Array.prototype.map.call(n.rows, function (r) { return '| ' + Array.prototype.map.call(r.cells, function (c) { return c.innerText.replace(/\s*\n\s*/g, ' / ').replace(/\|/g, '/').trim(); }).join(' | ') + ' |'; });
        if (rows.length) rows.splice(1, 0, '|' + Array(n.rows[0].cells.length + 1).join(' --- |'));
        out.push(rows.join('\n') + '\n');
      } else out.push(n.innerText.trim() + '\n');
    });
    return '# Escolha da estratégia genérica\n' + out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* ---------- exemplo: a Padaria Bom Grão, continuação do caso do Cap. 1 ---------- */
  function exemplo() {
    return {
      empresa: 'Padaria Bom Grão (exemplo)', unidade: 'Padaria de bairro: pães, confeitaria e café',
      industria: 'Padarias e confeitarias que atendem o bairro, incluindo as seções de padaria dos supermercados próximos.',
      forcas: { ent: 'alta', riv: 'alta', sub: 'media', comp: 'media', forn: 'media' },
      valor: 'No pão francês: preço e pão quente na hora certa. Na confeitaria e no café da manhã: sabor, confiança na encomenda, ambiente e atendimento que conhece o cliente.',
      alvo: { escopo: 'segmento', tipo: 'comb', segmento: 'Moradores do bairro que encomendam bolos e salgados para ocasiões, e empresas vizinhas que pedem café da manhã e coffee break.',
        diferenca: 'Para eles, sabor, pontualidade e confiança pesam mais que preço; o supermercado e as franquias atendem mal encomendas personalizadas.',
        amplos: 'O supermercado vende bolos prontos padronizados; as franquias têm cardápio fixo e não personalizam.' },
      vant: {
        custo: { unit: 1, escala: 0, insumo: 1, proj: 1, exp: 1, ctrl: 1, reinv: 0 },
        sing: { percep: 1, premio: 2, dims: 1, leal: 2, imit: 1 },
        'custo_notas': { escala: 'O supermercado compra farinha e embalagens em volume muito maior' },
        'sing_notas': { premio: 'Bolos sob encomenda vendidos acima da média do bairro sem perder clientes' }
      },
      req: { capital: 0, proc: 1, superv: 2, design: 1, dist: 1, ctrlr: 1, estr: 1, metas: 0, mkt: 0, engp: 1, criat: 2, pesq: 0, reput: 2, trad: 2, canais: 1, coord: 1, aval: 1, talentos: 1 },
      reqNota: 'Negócio familiar, com a dona próxima dos clientes e da produção; incentivos informais.',
      meio: { vol: 1, nata: 0, semcusto: 2, semdif: 1, semfoco: 1, cultura: 1, vaivem: 1 },
      meioNota: 'No pão francês, a padaria disputa preço com o supermercado sem ter escala. A decisão é tratar o pão como serviço de base e concentrar a estratégia nas encomendas e no café da manhã.',
      escolha: { estr: 'enf-dif', porque: 'Entrada e rivalidade são altas no pão francês, onde não há como vencer pelo custo. No segmento de encomendas e café da manhã, a padaria já cobra mais e tem clientes leais.',
        replicar: 'Receitas próprias, a confeiteira experiente e a relação com as empresas vizinhas. O supermercado não quer personalizar; as franquias não podem mudar o cardápio.',
        renuncia: 'Deixar de brigar pelo menor preço do pão francês e não ampliar a linha de produtos industrializados.' },
      defesa: {
        ent: 'Um entrante precisaria de receitas, reputação e relações que levam anos; abrir uma padaria é fácil, conquistar encomendas não.',
        riv: 'Nas encomendas, a comparação é menos por preço e mais por confiança.',
        sub: 'Bolo industrializado substitui o lanche do dia a dia, mas não a encomenda de uma ocasião.',
        comp: 'Clientes de encomenda trocam menos de fornecedor; as empresas vizinhas passam a ter contrato mensal.',
        forn: 'A margem maior absorve altas da farinha; o risco é a confeiteira (mão de obra escassa).'
      },
      riscos: { nao: 'm', erosao: 'b', gapf: 'b', converge: 'm', subfoco: 'a' },
      riscosNota: { subfoco: 'Confeiteiras que vendem por aplicativo, focadas só em bolos de festa', converge: 'Supermercados começando a aceitar encomendas personalizadas', nao: 'Saída da confeiteira-chave' },
      plano: {
        operacoes: 'Produção de confeitaria em horário próprio; fornada das 17h para o pão.', compras: 'Ingredientes de qualidade para a confeitaria; farinha do pão comprada pela central de compras do bairro.',
        produto: 'Linha de bolos assinatura e cardápio de coffee break.', mercado: 'Catálogo no aplicativo de mensagens; visita às empresas num raio de 1 km.',
        servico: 'Encomenda confirmada em até 1 hora; entrega nas empresas.', org: 'Formar uma segunda confeiteira; bônus ligado à satisfação nas encomendas.',
        indicadores: 'Participação das encomendas na margem total; clientes de encomenda que voltam em 90 dias; contratos mensais com empresas.',
        prox: '1) Catálogo e preços das encomendas. 2) Visitar 15 empresas vizinhas. 3) Contratar e treinar a segunda confeiteira.'
      }
    };
  }

  /* ---------- desenho ---------- */
  function feito(id) {
    var d = dados();
    if (id === 'base') return !!(d.industria || FORCAS.some(function (f) { return pegar(d, 'forcas.' + f.id); }));
    if (id === 'alvo') return !!pegar(d, 'alvo.escopo');
    if (id === 'vant') { var v = vantagem(); return v.custo.n + v.sing.n >= 6; }
    if (id === 'req') { var q = requisitos(); return q.custo.n + q.dif.n >= 9; }
    if (id === 'meio') return meio().n >= 4;
    if (id === 'esc') return !!pegar(d, 'escolha.estr');
    if (id === 'def') return !!(d.defesa && Object.keys(d.defesa).some(function (k) { return d.defesa[k]; }));
    if (id === 'risc') return !!(d.riscos && Object.keys(d.riscos).length);
    if (id === 'plano') return !!(d.plano && Object.keys(d.plano).some(function (k) { return d.plano[k]; }));
    return false;
  }
  function desenharBarra() {
    raiz.querySelector('[data-estr-sel]').innerHTML = BD.lista.map(function (x) {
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
    pintarMedidores();
  }

  function iniciar() {
    raiz = document.getElementById('estrat');
    if (!raiz) return;
    carregar();
    raiz.innerHTML =
      '<div class="diag-barra"><label for="estr-sel">Análise</label><select class="campo" id="estr-sel" data-estr-sel style="width:auto;flex:1;min-width:180px"></select>' +
      '<button type="button" class="btn btn-sec" data-acao="novo">+ Nova</button><button type="button" class="btn btn-sec" data-acao="duplicar">Duplicar</button>' +
      '<button type="button" class="btn btn-sec" data-acao="exemplo">Carregar exemplo</button><button type="button" class="btn btn-sec" data-acao="excluir" style="color:var(--laranja-ink)">Excluir</button></div>' +
      '<nav class="diag-passos" data-passos aria-label="Passos da análise"></nav><div class="diag-passo" data-passo></div>';
    desenhar();

    var tmr;
    raiz.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      por(dados(), k, e.target.value);
      if (k === 'empresa') { atual().nome = e.target.value || 'Sem nome'; desenharBarra(); }
      clearTimeout(tmr); tmr = setTimeout(function () { gravar(); desenharPassos(); }, 350);
    });
    raiz.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-estr-sel')) { BD.atual = e.target.value; passo = 0; gravar(); desenhar(); }
    });
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      var d = dados();
      if (b.hasAttribute('data-ir')) { var n = parseInt(b.getAttribute('data-ir'), 10); if (n >= 0 && n < PASSOS.length) { passo = n; desenhar(); raiz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } return; }
      if (b.hasAttribute('data-item')) {
        var cam = b.getAttribute('data-item') + '.' + b.getAttribute('data-id'), val = Number(b.getAttribute('data-val'));
        por(d, cam, pegar(d, cam) === val ? null : val);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x === b && pegar(d, cam) != null; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); pintarMedidores(); desenharPassos(); return;
      }
      if (b.hasAttribute('data-esc')) {
        var c = b.getAttribute('data-esc'), v = b.getAttribute('data-v');
        por(d, c, pegar(d, c) === v ? null : v);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-v') === pegar(d, c); x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); desenharPassos(); return;
      }
      var acao = b.getAttribute('data-acao');
      if (acao === 'importar') {
        var sel = raiz.querySelector('#e-imp'), src = diagnosticosCap1().filter(function (x) { return x.id === sel.value; })[0];
        if (!src) return;
        var dd = src.dados || {};
        ['empresa', 'unidade', 'industria'].forEach(function (k) { if (dd[k]) d[k] = dd[k]; });
        d.forcas = d.forcas || {};
        FORCAS.forEach(function (f) { var nv = nivelDiag(dd, f.id); if (nv) d.forcas[f.id] = nv; });
        d.origem = src.id; atual().nome = d.empresa || atual().nome;
        gravar(); desenhar(); EC.aviso('Indústria e forças importadas do diagnóstico.');
      } else if (acao === 'novo') { var nome = prompt('Nome da empresa para a nova análise:', ''); if (nome == null) return; novo(nome.trim() || 'Nova empresa'); desenhar(); EC.aviso('Nova análise criada.'); }
      else if (acao === 'duplicar') { var cp = JSON.parse(JSON.stringify(d)); cp.empresa = (cp.empresa || 'Análise') + ' (cópia)'; novo(cp.empresa, false, cp); desenhar(); EC.aviso('Cópia criada.'); }
      else if (acao === 'exemplo') { novo('Padaria Bom Grão (exemplo)', false, exemplo()); desenhar(); EC.aviso('Exemplo carregado como uma análise nova.'); }
      else if (acao === 'excluir') {
        if (!confirm('Excluir a análise "' + (atual().nome || '') + '"? Esta ação não pode ser desfeita.')) return;
        BD.lista = BD.lista.filter(function (x) { return x.id !== BD.atual; });
        if (!BD.lista.length) novo('Minha empresa', true);
        BD.atual = BD.lista[0].id; passo = 0; gravar(); desenhar();
      }
      var r = b.getAttribute('data-acao-rel');
      if (r === 'imprimir') {
        document.body.classList.add('imprimir-relatorio'); window.print();
        setTimeout(function () { document.body.classList.remove('imprimir-relatorio'); }, 500);
      } else if (r === 'baixar') {
        EC.baixar('estrategia-' + (d.empresa || 'empresa').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md', relatorioTexto(), 'text/markdown;charset=utf-8');
      } else if (r === 'copiar') {
        if (navigator.clipboard) navigator.clipboard.writeText(relatorioTexto()).then(function () { EC.aviso('Texto copiado.'); }, function () { EC.aviso('Não foi possível copiar; use "Baixar texto".'); });
      }
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('imprimir-relatorio'); });
  }

  window.ESTR = { sugestao: function () { return sugestao(); }, vantagem: function () { return vantagem(); }, meio: function () { return meio(); }, relatorioTexto: function () { return relatorioTexto(); } };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
