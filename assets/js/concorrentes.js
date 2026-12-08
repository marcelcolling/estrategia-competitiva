/* =========================================================
   Manual de aplicação do Cap. 3: análise de um concorrente.
   Tudo fica no navegador.
   Chave: ec_v1::concorrentes = { atual, lista:[{id,nome,criado,atualizado,dados}] }
   Pode importar a empresa, a indústria e a estratégia de uma análise do Cap. 2 (ec_v1::estrategias).
   ========================================================= */
(function () {
  'use strict';
  var EC = window.EC;

  var ESTR = {
    custo: 'Liderança no custo total', dif: 'Diferenciação',
    'enf-custo': 'Enfoque com custo menor no segmento', 'enf-dif': 'Enfoque com diferenciação no segmento',
    meio: 'Sem estratégia clara (meio-termo)'
  };
  var TIPO = { existente: 'Concorrente existente', potencial: 'Concorrente potencial', alvo: 'Possível alvo ou autor de aquisição' };
  var GRUPO = { barreira: 'Supera barreiras a custo baixo', sinergia: 'Ganharia sinergia', extensao: 'Estenderia a estratégia do grupo', integracao: 'Cliente ou fornecedor que pode se integrar' };
  var PAPEL = { caixa: 'Fonte de caixa', colheita: 'Colheita ou venda', estab: 'Estabilidade', defesa: 'Defesa de outro negócio', aposta: 'Aposta de crescimento', alavanca: 'Alavanca do grupo', na: 'Não faz parte de um grupo' };
  var PAPEL_LEITURA = {
    caixa: 'Protege margem e caixa e investe pouco. Dá para ganhar posição sem ameaçar o caixa que ela entrega (p. 57).',
    colheita: 'Tende a reagir pouco a perdas de participação. Atenção a um eventual comprador.',
    estab: 'Defende vendas estáveis, mesmo à custa de lucro (p. 58).',
    defesa: 'Pode aceitar lucro baixo para proteger outro negócio do grupo. O que a provoca é a ameaça a esse negócio.',
    aposta: 'Tem apoio e capital. Tentar ganhar participação contra ela é potencialmente explosivo (p. 58).',
    alavanca: 'Pesa muito no resultado do grupo e será protegida com vigor (p. 57).',
    na: 'Sem controladora: as metas da própria empresa decidem.'
  };
  var NIVEL3 = { b: 'Baixa', m: 'Média', a: 'Alta' };
  var NV = { b: 0, m: 1, a: 2 };

  /* ---------- itens (redação nossa; páginas do livro) ----------
     cada item: [id, título, ajuda]  */
  var SINAIS = [
    ['pos', 'Acredita numa posição (custo, qualidade, lealdade dos clientes) que os fatos não confirmam', 'p. 59, pergunta 1'],
    ['emoc', 'Tem forte identificação histórica ou emocional com certos produtos ou políticas', 'p. 59, pergunta 2'],
    ['fund', 'Mantém valores ou políticas do fundador mesmo com o mercado mudando', 'p. 59, pergunta 4'],
    ['dem', 'Parece superestimar ou subestimar a demanda futura ou uma tendência', 'p. 59, pergunta 5'],
    ['riv', 'Parece subestimar ou superestimar algum concorrente, inclusive nós', 'p. 60, pergunta 6'],
    ['conv', 'Repete regras práticas do setor que já não refletem o mercado', 'p. 60, pergunta 7'],
    ['filtro', 'Lê os fatos novos pelas lentes da estratégia atual', 'p. 60, pergunta 8']
  ];
  var SINAIS_OPS = [['Sim', 2, 'bom'], ['Em parte', 1, 'medio'], ['Não', 0, 'medio']];
  var AREAS = [
    ['prod', 'Produtos', 'Como o usuário vê os produtos em cada segmento; amplitude e profundidade da linha.'],
    ['dist', 'Revenda e distribuição', 'Cobertura, qualidade e força das relações com os canais.'],
    ['mkt', 'Marketing e vendas', 'Composto de marketing, pesquisa, lançamentos, força de vendas.'],
    ['ops', 'Operações', 'Custo de produção, tecnologia, flexibilidade, localização, insumos, integração.'],
    ['ped', 'Pesquisa e engenharia', 'Patentes, capacidade de P&D, equipe, acesso a fontes externas.'],
    ['custo', 'Custos totais', 'Custo relativo, custos compartilhados com outras unidades, fontes de escala.'],
    ['fin', 'Força financeira', 'Caixa, capacidade de endividamento e de captar capital, gestão financeira.'],
    ['org', 'Organização', 'Unidade de valores, cansaço organizacional, coerência com a estratégia.'],
    ['ger', 'Capacidade gerencial', 'Liderança, coordenação entre áreas, profundidade e flexibilidade da gestão.'],
    ['port', 'Portfólio do grupo', 'Capacidade do grupo de apoiar e reforçar a unidade.'],
    ['outros', 'Outros', 'Acesso a órgãos de governo; rotatividade de pessoal.']
  ];
  var AREA_OPS = [['Mais forte que nós', 2, 'ruim'], ['Parecido', 1, 'medio'], ['Mais fraco', 0, 'bom']];
  var SINT = [
    ['rapida', 'Capacidade de resposta rápida', 'Caixa livre, crédito de reserva, capacidade ociosa, produtos prontos para lançar (p. 66).'],
    ['adapt', 'Capacidade de adaptação', 'Custos mais variáveis que fixos, poucas barreiras de saída, nada compartilhado que o prenda (pp. 66–67).'],
    ['folego', 'Fôlego para uma batalha longa', 'Reservas de caixa, direção unida, metas de longo prazo, sem pressão do mercado de ações (p. 67).'],
    ['cresc', 'Capacidade de crescer com o mercado', 'Pessoas, habilidades, fábrica e crescimento sustentável em termos financeiros (pp. 65–66).']
  ];
  var SINT_OPS = [['Alta', 2, 'ruim'], ['Média', 1, 'medio'], ['Baixa', 0, 'bom']];
  var FONTES = [
    ['vendas', 'Relatos da força de vendas e dos clientes', 'campo'],
    ['canais', 'Distribuidores, revendedores e fornecedores em comum', 'campo'],
    ['produto', 'Compra e análise dos produtos ou serviços do concorrente', 'campo'],
    ['eventos', 'Feiras, eventos e associações do setor', 'campo'],
    ['site', 'Site, loja virtual, preços e sortimento', 'publicada'],
    ['vagas', 'Anúncios de vagas', 'publicada'],
    ['aval', 'Avaliações e reclamações de clientes na internet', 'publicada'],
    ['impr', 'Imprensa, entrevistas e falas dos dirigentes', 'publicada'],
    ['docs', 'Documentos públicos (CVM, juntas comerciais, INPI, processos)', 'publicada']
  ];
  var FONTE_OPS = [['Já acompanho', 2, 'bom'], ['Vou acompanhar', 1, 'medio'], ['Não se aplica', 0, 'medio']];
  var LINHAS_PADRAO = [
    { tipo: 'jog', nome: 'Completar a linha de produtos' }, { tipo: 'jog', nome: 'Melhorar a qualidade e o serviço' },
    { tipo: 'jog', nome: 'Reduzir preço e competir em custo' }, { tipo: 'amb', nome: 'Alta forte no custo das matérias-primas' },
    { tipo: 'amb', nome: 'Queda nas vendas da indústria' }, { tipo: 'amb', nome: 'Compradores mais atentos a custo' }
  ];
  var PASSOS = [
    { id: 'base', t: 'Quem analisar' }, { id: 'metas', t: 'Metas' }, { id: 'hip', t: 'Hipóteses' },
    { id: 'hist', t: 'História e liderança' }, { id: 'estr', t: 'Estratégia atual' }, { id: 'cap', t: 'Capacidades' },
    { id: 'ofen', t: 'Movimentos ofensivos' }, { id: 'def', t: 'Matriz defensiva' }, { id: 'campo', t: 'Perfil e campo de batalha' },
    { id: 'intel', t: 'Inteligência' }, { id: 'rel', t: 'Relatório' }
  ];

  /* ---------- armazenamento ---------- */
  var BD, raiz, passo = 0;
  function carregar() {
    BD = EC.ler('concorrentes', null);
    if (!BD || !Array.isArray(BD.lista)) BD = { atual: null, lista: [] };
    if (!BD.lista.length) novo('Concorrente 1', true);
    if (!atual()) BD.atual = BD.lista[0].id;
  }
  function gravar() { var d = atual(); if (d) d.atualizado = new Date().toISOString(); EC.gravar('concorrentes', BD); }
  function atual() { for (var i = 0; i < BD.lista.length; i++) if (BD.lista[i].id === BD.atual) return BD.lista[i]; return null; }
  function dados() { var d = atual(); if (!d.dados) d.dados = {}; return d.dados; }
  function novo(nome, silencioso, base) {
    var d = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nome, criado: new Date().toISOString(), atualizado: new Date().toISOString(), dados: base || { concorrente: nome } };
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

  /* ---------- cálculos ---------- */
  function indice(lista, resp) {
    var soma = 0, n = 0;
    lista.forEach(function (it) { var v = resp[it[0]]; if (v != null && v !== '') { soma += Number(v); n++; } });
    return n ? { v: soma / (2 * n), n: n, total: lista.length } : { v: null, n: 0, total: lista.length };
  }
  function forca() { return indice(AREAS, pegar(dados(), 'cap.areas') || {}); }
  function reacao() { return indice(SINT, pegar(dados(), 'cap.sint') || {}); }
  function cegos() { return indice(SINAIS, pegar(dados(), 'hip.sinais') || {}); }
  function linhas() {
    var d = dados();
    if (!d.def || !Array.isArray(d.def.linhas)) { d.def = d.def || {}; d.def.linhas = JSON.parse(JSON.stringify(LINHAS_PADRAO)); }
    return d.def.linhas;
  }
  // atratividade de uma jogada: vulnerabilidade alta, provocação baixa, retaliação pouco eficaz
  function nota(r) {
    if (!r || !r.vul || !r.prov || !r.efi) return null;
    return (NV[r.vul] + (2 - NV[r.prov]) + (2 - NV[r.efi])) / 6;
  }
  function ranking() {
    return linhas().map(function (r, i) { return { i: i, nome: r.nome || 'Sem nome', tipo: r.tipo, nota: nota(r), r: r }; })
      .filter(function (x) { return x.tipo === 'jog' && x.nota != null; })
      .sort(function (a, b) { return b.nota - a.nota; });
  }
  function pct(x) { return x == null ? '—' : Math.round(x * 100) + '%'; }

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
  function itens(base, lista, ops, comNota) {
    var r = pegar(dados(), base) || {}, notas = pegar(dados(), base + '_notas') || {};
    return lista.map(function (it) {
      var v = r[it[0]];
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
  function htmlLinhaDef(r, i) {
    var tipo = r.tipo === 'amb' ? 'Mudança no ambiente' : 'Jogada nossa';
    function crit(campo, rot) {
      return '<div class="def-c"><span>' + rot + '</span>' + botoes('def.linhas.' + i + '.' + campo, NIVEL3) + '</div>';
    }
    return '<div class="det def-linha"><div class="det-t"><input class="campo" data-k="def.linhas.' + i + '.nome" value="' + esc(r.nome || '') + '" aria-label="Evento ' + (i + 1) + '" placeholder="Descreva a jogada ou a mudança">' +
      '<small>' + tipo + ' · <button type="button" class="def-del" data-acao="del-linha" data-i="' + i + '">remover</button></small></div>' +
      '<div class="def-crit">' + crit('vul', 'Vulnerabilidade') + crit('prov', 'Provocação') + crit('efi', 'Eficácia da retaliação') + '</div></div>';
  }
  function htmlRanking() {
    var rk = ranking();
    if (!rk.length) return '<p class="vazio">Avalie as suas jogadas nos três critérios para ver a ordem de atratividade.</p>';
    return '<ol class="def-rank">' + rk.map(function (x) {
      return '<li><b>' + esc(x.nome) + '</b> <span class="f-nivel ' + (x.nota >= 0.67 ? 'f-baixa' : (x.nota >= 0.34 ? 'f-media' : 'f-alta')) + '">' + pct(x.nota) + '</span></li>';
    }).join('') + '</ol><p class="fonte-ref">Atratividade = média de vulnerabilidade alta, provocação baixa e retaliação pouco eficaz. 100% é a jogada ideal do campo de batalha (p. 70).</p>';
  }

  function estrategiasCap2() {
    var bd = EC.ler('estrategias', null);
    return bd && Array.isArray(bd.lista) ? bd.lista : [];
  }

  /* ---------- passos ---------- */
  function htmlPasso(id) {
    var d = dados();
    switch (id) {
      case 'base':
        var ests = estrategiasCap2();
        return '<p class="ajuda">Uma análise para cada concorrente. Comece pela sua empresa e pela indústria. Se você fez a análise de estratégia do Capítulo 2 neste navegador, importe a empresa, a indústria e a estratégia escolhida.</p>' +
          (ests.length ? '<div class="diag-barra" style="margin-bottom:1rem"><label for="k-imp">Análise do Cap. 2</label><select class="campo" id="k-imp" style="width:auto;flex:1;min-width:180px">' +
            ests.map(function (x) { return '<option value="' + x.id + '">' + esc(x.nome || 'Sem nome') + '</option>'; }).join('') +
            '</select><button type="button" class="btn btn-sec" data-acao="importar">Importar</button></div>' : '<p class="vazio">Nenhuma análise de estratégia do Capítulo 2 neste navegador. Você pode fazer uma depois e importar.</p>') +
          '<div class="campos-2">' + texto('empresa', 'Sua empresa', '', 1, 'Ex.: Padaria Bom Grão') + texto('estrPropria', 'Estratégia da sua empresa', 'Do Capítulo 2.', 1) + '</div>' +
          texto('industria', 'Qual é a indústria?', '', 2) +
          texto('concorrente', 'Concorrente analisado nesta ficha', 'Dá o nome à análise.', 1, 'Ex.: seção de padaria do supermercado vizinho') +
          escolha('tipo', 'Que tipo de concorrente é?', TIPO) +
          (d.tipo === 'potencial' ? escolha('grupo', 'De que grupo de entrantes potenciais ele vem? (p. 50)', GRUPO) : '') +
          texto('porque', 'Por que ele merece uma análise completa?', 'Peso no mercado, clientes em comum, ameaça de entrada, jogada recente.', 2) +
          texto('outros', 'Outros concorrentes e entrantes potenciais a vigiar', 'Uma lista curta, para fichas futuras (módulo 3).', 2) +
          texto('fusoes', 'Fusões e aquisições prováveis', 'Quem pode comprar quem? Situação de propriedade, capacidade de enfrentar o futuro, atratividade como base (p. 50).', 2);
      case 'metas':
        return '<p class="ajuda">O que o concorrente quer e como ele mede o próprio sucesso (pp. 50–58). Prefira evidências: declarações, metas divulgadas, a forma como paga os executivos.</p>' +
          texto('metas.financeiras', 'Metas financeiras e as trocas entre elas', 'Lucro ou crescimento? Curto ou longo prazo? Dividendos? (pergunta 1)', 2) +
          escolha('metas.risco', 'Atitude diante do risco', { ousado: 'Ousado', equilibrado: 'Equilibrado', cauteloso: 'Cauteloso' }) +
          texto('metas.valores', 'Valores, crenças e identidade', 'Quer ser o líder, o estadista, o independente, o líder tecnológico? Tradições que viraram meta? (pergunta 3)', 2) +
          texto('metas.incentivos', 'Estrutura, controles e incentivos', 'Quem decide preço e investimento? Como executivos e vendedores são pagos? (perguntas 4 e 5)', 2) +
          escolha('metas.unanimidade', 'A direção está unida?', { unida: 'Unida', dividida: 'Dividida em facções', nao: 'Não sei' }) +
          texto('metas.restricoes', 'Restrições contratuais, regulatórias ou antitruste', '(perguntas 10 e 11)', 2) +
          '<h5 style="margin:1.2rem 0 0.2rem">Se ele faz parte de um grupo</h5>' +
          texto('metas.controladora', 'O que a controladora quer da unidade', 'Resultados do grupo, importância da unidade, por que entrou no negócio, relações com outras unidades (pp. 53–56).', 3) +
          escolha('metas.papel', 'Papel provável da unidade no portfólio do grupo (pp. 56–57)', PAPEL) +
          '<div class="sugestao" data-papel></div>' +
          texto('metas.apego', 'Apego emocional ou barreiras de saída', 'É um dos primeiros negócios do grupo? A direção atual o criou ou comprou? (pergunta 15)', 2);
      case 'hip':
        return '<p class="ajuda">O que o concorrente acredita sobre si e sobre a indústria (pp. 58–60). Hipóteses erradas criam pontos cegos: áreas em que ele não vê, vê errado ou vê devagar.</p>' +
          texto('hip.si', 'O que ele acredita sobre si mesmo', 'Posição em custo, qualidade, tecnologia, lealdade dos clientes.', 2) +
          texto('hip.industria', 'O que ele acredita sobre a indústria e os concorrentes', 'Demanda futura, tendências, metas e capacidades dos rivais (inclusive as suas).', 2) +
          texto('hip.convencional', 'Que "sabedoria convencional" ele segue?', 'Regras práticas do setor que talvez já não valham (p. 60).', 2) +
          '<h5 style="margin:1.2rem 0 0.2rem">Sinais de ponto cego</h5><p class="fonte-ref">"Sim" indica um possível ponto cego: uma oportunidade para você.</p>' +
          itens('hip.sinais', SINAIS, SINAIS_OPS, true) +
          '<div class="sintese-graf" data-medidores="hip"></div>' +
          texto('hip.cegos', 'Pontos cegos mais prováveis', 'Que jogada sua ele demoraria a perceber ou a levar a sério?', 2);
      case 'hist':
        return '<p class="ajuda">A história e a formação dos dirigentes revelam metas e hipóteses (pp. 61–63).</p>' +
          escolha('hist.desempenho', 'Desempenho atual comparado ao passado recente', { melhor: 'Melhor', igual: 'Parecido', pior: 'Pior' }) +
          texto('hist.fracassos', 'Onde ele fracassou e talvez não volte?', 'A memória de fracassos pesa muito (p. 61).', 2) +
          texto('hist.sucessos', 'Onde ele brilhou e se sente confiante?', 'Lançamentos, marketing, preço, serviço.', 2) +
          escolha('hist.velocidade', 'Como costuma reagir a jogadas dos rivais: velocidade', { rapida: 'Rápida', lenta: 'Lenta', nao: 'Não sei' }) +
          escolha('hist.estilo', 'Como costuma reagir: estilo', { racional: 'Racional', emocional: 'Emocional', nao: 'Não sei' }) +
          texto('hist.reacoes', 'Exemplos de reações passadas', 'A que eventos reagiu mal, e por quê?', 2) +
          texto('hist.lideres', 'Os dirigentes: formação, trajetória e o que deu certo para eles', 'Área de origem, empresas por onde passaram, grandes eventos que viveram (pp. 61–62).', 3) +
          texto('hist.conselheiros', 'Conselheiros e assessores', 'Consultorias, agências, bancos: o que costumam recomendar? (p. 63)', 2);
      case 'estr':
        return '<p class="ajuda">A estratégia atual é o conjunto das principais políticas em cada área e a forma como se interligam (p. 63). Descreva pelo que ele faz, não pelo que ele diz.</p>' +
          escolha('estr.generica', 'Que estratégia genérica as políticas dele sugerem? (Capítulo 2)', ESTR) +
          '<div class="campos-2">' + texto('estr.produto', 'Produto e linha', '', 2) + texto('estr.preco', 'Preço e condições', '', 2) + '</div>' +
          '<div class="campos-2">' + texto('estr.canais', 'Canais e distribuição', '', 2) + texto('estr.operacoes', 'Operações e compras', '', 2) + '</div>' +
          '<div class="campos-2">' + texto('estr.marketing', 'Marketing, vendas e serviço', '', 2) + texto('estr.mudancas', 'Mudanças recentes', 'Lançamentos, contratações, investimentos, saídas.', 2) + '</div>';
      case 'cap':
        return '<p class="ajuda">Compare o concorrente com a sua empresa nas áreas da Figura 3-2 (pp. 64–65). Depois, avalie as quatro capacidades-síntese (pp. 65–67).</p>' +
          itens('cap.areas', AREAS, AREA_OPS, true) +
          '<h5 style="margin:1.2rem 0 0.2rem">Capacidades-síntese</h5>' +
          itens('cap.sint', SINT, SINT_OPS) +
          '<div class="sintese-graf" data-medidores="cap"></div>' +
          texto('cap.centrais', 'Em que ele é melhor e em que é pior?', 'Capacidades centrais (p. 65).', 2) +
          texto('cap.cresc', 'Ele consegue crescer com o mercado?', 'Se tiver os dados: retorno sobre o patrimônio × parcela do lucro retida, comparado ao crescimento do mercado (simulador do módulo 6).', 2);
      case 'ofen':
        return '<p class="ajuda">Que mudanças o concorrente pode iniciar (pp. 67–68)? Compare as metas dele com a posição atual.</p>' +
          escolha('ofen.satisfeito', 'Ele parece satisfeito com a posição atual?', { sim: 'Sim', parte: 'Em parte', nao: 'Não' }) +
          texto('ofen.movimentos', 'Movimentos ou mudanças de estratégia mais prováveis', 'Reflitam a visão de futuro dele, os pontos fortes que ele acredita ter e os rivais que ele acha vulneráveis.', 3) +
          escolha('ofen.forca', 'Força e seriedade esperadas desses movimentos', NIVEL3) +
          texto('ofen.ganho', 'O que ele ganharia com eles?', 'Um ganho grande (por exemplo, mudar a posição de custo) indica que ele vai insistir mesmo com resistência (p. 68).', 2);
      case 'def':
        return '<p class="ajuda">A Figura 3-3 (p. 69): liste as suas jogadas viáveis e as mudanças possíveis no ambiente, e avalie cada uma por três critérios. Os nomes são editáveis.</p>' +
          '<div class="grade" style="margin-bottom:0.6rem"><div class="cartao"><h5>Vulnerabilidade</h5><p>O evento o afeta mais que a nós? Exigiria capital demais para acompanhar?</p></div><div class="cartao"><h5>Provocação</h5><p>Toca um botão quente, a ponto de ele retaliar mesmo pagando caro?</p></div><div class="cartao"><h5>Eficácia da retaliação</h5><p>Se ele reagir, consegue reagir depressa e bem?</p></div></div>' +
          linhas().map(htmlLinhaDef).join('') +
          '<div class="mod-fim-acoes" style="margin:0.8rem 0"><button type="button" class="btn btn-sec" data-acao="add-jog">+ Jogada nossa</button><button type="button" class="btn btn-sec" data-acao="add-amb">+ Mudança no ambiente</button></div>' +
          '<h5 style="margin:1rem 0 0.2rem">Suas jogadas, da mais à menos atraente</h5><div data-ranking></div>' +
          texto('def.botoes', 'Botões quentes do concorrente', 'Áreas em que uma ameaça provoca resposta desproporcional (p. 68).', 2);
      case 'campo':
        var rk = ranking();
        return '<p class="ajuda">Junte tudo nas quatro perguntas do centro da Figura 3-1 (p. 49) e escolha o campo de batalha (pp. 70–71).</p>' +
          (rk.length ? '<div class="sugestao"><div><p><strong>Jogada mais atraente na sua matriz: ' + esc(rk[0].nome) + ' (' + pct(rk[0].nota) + ')</strong></p><p>É uma leitura das suas respostas no passo 8; a escolha é sua.</p></div></div>' : '') +
          texto('perfil.satisfeito', '1. Ele está satisfeito com a posição atual?', '', 2) +
          texto('perfil.movimentos', '2. Que jogadas ou mudanças de estratégia ele provavelmente fará?', '', 2) +
          texto('perfil.vulneravel', '3. Onde ele é vulnerável?', '', 2) +
          texto('perfil.retaliacao', '4. O que provocaria a retaliação maior e mais eficaz?', '', 2) +
          '<h5 style="margin:1.2rem 0 0.2rem">Campo de batalha</h5>' +
          texto('campo.escolhido', 'Onde a sua empresa vai lutar', 'Segmento ou dimensão em que ele está mal preparado, desinteressado ou desconfortável.', 2) +
          texto('campo.legado', 'Há algo que o deixaria paralisado ou com motivos conflitantes?', 'Legado que torna a imitação cara (Folger\'s) ou resposta que prejudicaria outro negócio dele (IBM).', 2) +
          texto('campo.evitar', 'O que evitar', 'Jogadas que tocam os botões quentes ou em que ele retalia com eficácia.', 2);
      case 'intel':
        return '<p class="ajuda">Como manter esta ficha viva (pp. 71–74). Marque as fontes que vai usar e defina quem cuida disso.</p>' +
          itens('intel.fontes', FONTES.map(function (f) { return [f[0], f[1], f[2] === 'campo' ? 'Dado de campo' : 'Dado publicado']; }), FONTE_OPS) +
          '<div class="campos-2">' + texto('intel.responsavel', 'Ponto focal', 'Quem junta e organiza as informações.', 1) + '<div class="campo-g"><label>Revisão da ficha</label>' + botoes('intel.frequencia', { mensal: 'Mensal', trimestral: 'Trimestral', semestral: 'Semestral' }) + '</div></div>' +
          texto('intel.comunicacao', 'Como a informação chega a quem decide', 'Boletim, reunião, apresentação no planejamento. Para Porter, é a função que não pode faltar (p. 74).', 2) +
          escolha('intel.limites', 'Limites éticos e legais combinados com a equipe', { sim: 'Sim: só fontes legítimas, nada de informação confidencial de terceiros nem troca de dados sensíveis com concorrentes' });
      case 'rel':
        return '<p class="ajuda">Confira o resumo. Você pode imprimir ou salvar em PDF, baixar o texto ou copiar para colar em outro documento.</p>' +
          '<div class="mod-fim-acoes" style="margin:0 0 1rem"><button type="button" class="btn btn-prim" data-acao-rel="imprimir">Imprimir / salvar PDF</button>' +
          '<button type="button" class="btn btn-sec" data-acao-rel="baixar">Baixar texto (.md)</button><button type="button" class="btn btn-sec" data-acao-rel="copiar">Copiar texto</button></div>' +
          '<div class="relatorio-area"><div class="relatorio">' + relatorioHTML() + '</div></div>';
    }
    return '';
  }

  function pintarLeituras() {
    var m = raiz.querySelector('[data-medidores]');
    if (m) {
      if (m.getAttribute('data-medidores') === 'hip') {
        var c = cegos();
        m.innerHTML = linhaMedidor('Sinais de ponto cego', c.v, 'var(--verde)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + c.n + ' de ' + c.total + ' sinais avaliados. Quanto mais alto, mais espaço para jogadas que ele demora a perceber.</p>';
      } else {
        var f = forca(), r = reacao();
        m.innerHTML = linhaMedidor('Força relativa (Figura 3-2)', f.v, 'var(--laranja)') + linhaMedidor('Capacidade de reação', r.v, 'var(--azul-graf)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">0% = muito mais fraco que vocês; 100% = muito mais forte. Média das respostas.</p>';
      }
    }
    var p = raiz.querySelector('[data-papel]');
    if (p) {
      var pp = pegar(dados(), 'metas.papel');
      p.innerHTML = pp ? '<div><p><strong>' + PAPEL[pp] + '</strong></p><p>' + PAPEL_LEITURA[pp] + '</p></div>' : '<p>Escolha o papel para ver o comportamento esperado.</p>';
    }
    var rk = raiz.querySelector('[data-ranking]');
    if (rk) rk.innerHTML = htmlRanking();
  }

  /* ---------- relatório ---------- */
  function relatorioHTML() {
    var d = dados(), h = '';
    function bloco(t, v) { return v ? '<p><strong>' + t + ':</strong> ' + esc(v).replace(/\n/g, '<br>') + '</p>' : ''; }
    function op(mapa, v) { return v && mapa[v] ? mapa[v] : ''; }
    h += '<h5>' + esc(d.concorrente || 'Concorrente') + '</h5>';
    h += '<p class="fonte-ref">Análise da concorrência com base no Cap. 3 de Competitive Strategy (Porter, 1980)' + (d.empresa ? ', do ponto de vista de ' + esc(d.empresa) : '') + '. Gerado em ' + new Date().toLocaleDateString('pt-BR') + '.</p>';
    h += bloco('Indústria', d.industria) + bloco('Estratégia da nossa empresa', d.estrPropria) + bloco('Tipo', op(TIPO, d.tipo) + (d.tipo === 'potencial' && d.grupo ? ' (' + GRUPO[d.grupo].toLowerCase() + ')' : '')) +
      bloco('Por que analisar', d.porque) + bloco('Outros a vigiar', d.outros) + bloco('Fusões e aquisições prováveis', d.fusoes);
    var p = d.perfil || {};
    if (Object.keys(p).some(function (k) { return p[k]; })) {
      h += '<h5>Perfil de resposta</h5><table><tr><th>Pergunta</th><th>Resposta</th></tr>' +
        [['Está satisfeito com a posição atual?', p.satisfeito], ['Que jogadas provavelmente fará?', p.movimentos], ['Onde é vulnerável?', p.vulneravel], ['O que provocaria a retaliação maior e mais eficaz?', p.retaliacao]]
          .map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + esc(x[1] || '').replace(/\n/g, '<br>') + '</td></tr>'; }).join('') + '</table>';
    }
    var cp = d.campo || {};
    h += bloco('Campo de batalha', cp.escolhido) + bloco('Legado que paralisa ou divide o concorrente', cp.legado) + bloco('O que evitar', cp.evitar);
    var m = d.metas || {};
    h += '<h5>Metas</h5>' + bloco('Financeiras', m.financeiras) + bloco('Atitude diante do risco', op({ ousado: 'ousado', equilibrado: 'equilibrado', cauteloso: 'cauteloso' }, m.risco)) +
      bloco('Valores e identidade', m.valores) + bloco('Estrutura e incentivos', m.incentivos) + bloco('Direção', op({ unida: 'unida', dividida: 'dividida em facções', nao: 'não se sabe' }, m.unanimidade)) +
      bloco('Restrições', m.restricoes) + bloco('O que a controladora quer', m.controladora) +
      (m.papel ? bloco('Papel no portfólio', PAPEL[m.papel] + '. ' + PAPEL_LEITURA[m.papel]) : '') + bloco('Apego e barreiras de saída', m.apego);
    var hp = d.hip || {}, cg = cegos();
    h += '<h5>Hipóteses e pontos cegos</h5>' + bloco('Sobre si mesmo', hp.si) + bloco('Sobre a indústria e os rivais', hp.industria) + bloco('Sabedoria convencional', hp.convencional) +
      (cg.n ? bloco('Sinais de ponto cego', pct(cg.v) + ' (' + cg.n + ' de ' + cg.total + ' avaliados)') : '') + bloco('Pontos cegos mais prováveis', hp.cegos);
    var hs = d.hist || {};
    h += '<h5>História e liderança</h5>' + bloco('Desempenho frente ao passado recente', op({ melhor: 'melhor', igual: 'parecido', pior: 'pior' }, hs.desempenho)) +
      bloco('Fracassos', hs.fracassos) + bloco('Sucessos', hs.sucessos) +
      bloco('Reações passadas', [op({ rapida: 'rápidas', lenta: 'lentas', nao: '' }, hs.velocidade), op({ racional: 'racionais', emocional: 'emocionais', nao: '' }, hs.estilo)].filter(Boolean).join(' e ') + (hs.reacoes ? '. ' + hs.reacoes : '')) +
      bloco('Dirigentes', hs.lideres) + bloco('Conselheiros', hs.conselheiros);
    var es = d.estr || {};
    h += '<h5>Estratégia atual</h5>' + bloco('Estratégia genérica sugerida', op(ESTR, es.generica)) + bloco('Produto e linha', es.produto) + bloco('Preço e condições', es.preco) +
      bloco('Canais', es.canais) + bloco('Operações e compras', es.operacoes) + bloco('Marketing, vendas e serviço', es.marketing) + bloco('Mudanças recentes', es.mudancas);
    var ar = pegar(d, 'cap.areas') || {}, an = pegar(d, 'cap.areas_notas') || {}, sn = pegar(d, 'cap.sint') || {};
    var rotA = { 2: 'Mais forte que nós', 1: 'Parecido', 0: 'Mais fraco' }, rotS = { 2: 'Alta', 1: 'Média', 0: 'Baixa' };
    var temA = AREAS.filter(function (a) { return ar[a[0]] != null; });
    if (temA.length) h += '<h5>Capacidades (Figura 3-2)</h5><table><tr><th>Área</th><th>Comparado a nós</th><th>Evidência</th></tr>' + temA.map(function (a) {
      return '<tr><td>' + a[1] + '</td><td>' + rotA[ar[a[0]]] + '</td><td>' + esc(an[a[0]] || '') + '</td></tr>';
    }).join('') + '</table>';
    var temS = SINT.filter(function (s) { return sn[s[0]] != null; });
    if (temS.length) h += '<table><tr><th>Capacidade-síntese</th><th>Nível</th></tr>' + temS.map(function (s) { return '<tr><td>' + s[1] + '</td><td>' + rotS[sn[s[0]]] + '</td></tr>'; }).join('') + '</table>';
    var f = forca(), r = reacao();
    if (f.n || r.n) h += '<p><strong>Força relativa:</strong> ' + pct(f.v) + ' · <strong>Capacidade de reação:</strong> ' + pct(r.v) + '</p>';
    h += bloco('Melhor e pior área', pegar(d, 'cap.centrais')) + bloco('Crescimento com o mercado', pegar(d, 'cap.cresc'));
    var of = d.ofen || {};
    h += '<h5>Movimentos ofensivos</h5>' + bloco('Satisfeito com a posição', op({ sim: 'sim', parte: 'em parte', nao: 'não' }, of.satisfeito)) + bloco('Movimentos prováveis', of.movimentos) +
      bloco('Força e seriedade esperadas', op(NIVEL3, of.forca)) + bloco('O que ele ganharia', of.ganho);
    var ls = (d.def && Array.isArray(d.def.linhas) ? d.def.linhas : []).filter(function (x) { return x.vul || x.prov || x.efi; });
    if (ls.length) {
      h += '<h5>Capacidade defensiva (Figura 3-3)</h5><table><tr><th>Evento</th><th>Vulnerabilidade</th><th>Provocação</th><th>Eficácia da retaliação</th><th>Atratividade</th></tr>' + ls.map(function (x) {
        var n = x.tipo === 'jog' ? nota(x) : null;
        return '<tr><td>' + esc(x.nome || '') + (x.tipo === 'amb' ? ' (ambiente)' : '') + '</td><td>' + (NIVEL3[x.vul] || '—') + '</td><td>' + (NIVEL3[x.prov] || '—') + '</td><td>' + (NIVEL3[x.efi] || '—') + '</td><td>' + (n == null ? '—' : pct(n)) + '</td></tr>';
      }).join('') + '</table>';
    }
    h += bloco('Botões quentes', pegar(d, 'def.botoes'));
    var it = d.intel || {}, fo = it.fontes || {};
    var usadas = FONTES.filter(function (x) { return Number(fo[x[0]]) > 0; }).map(function (x) { return x[1] + (Number(fo[x[0]]) === 1 ? ' (a iniciar)' : ''); });
    if (usadas.length || it.responsavel || it.comunicacao) {
      h += '<h5>Sistema de inteligência</h5>' + bloco('Fontes', usadas.join('; ')) + bloco('Ponto focal', it.responsavel) +
        bloco('Revisão', op({ mensal: 'mensal', trimestral: 'trimestral', semestral: 'semestral' }, it.frequencia)) + bloco('Comunicação', it.comunicacao) +
        (it.limites === 'sim' ? bloco('Limites', 'combinado com a equipe: só fontes legítimas') : '');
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
    return '# Análise da concorrência\n' + out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* ---------- exemplo: a Padaria Bom Grão analisa a padaria do supermercado (continua o caso dos Caps. 1 e 2) ---------- */
  function exemplo() {
    return {
      empresa: 'Padaria Bom Grão (exemplo)', estrPropria: 'Enfoque com diferenciação: encomendas e café da manhã para empresas',
      industria: 'Padarias e confeitarias que atendem o bairro, incluindo as seções de padaria dos supermercados próximos.',
      concorrente: 'Seção de padaria do Supermercado Central', tipo: 'existente',
      porque: 'Está a duas quadras, atende os mesmos moradores e a rede anunciou que quer vender mais itens de maior margem. É o risco apontado na análise de estratégia: supermercados começando a aceitar encomendas personalizadas.',
      outros: 'Confeiteiras que vendem por aplicativo (enfoque mais estreito); franquia de confeitaria de outra cidade (supera barreiras a custo baixo).',
      fusoes: 'A rede regional do Supermercado Central pode ser comprada por uma rede nacional, que traria metas e recursos diferentes.',
      metas: {
        financeiras: 'Para a rede, a loja é avaliada por fluxo de clientes e margem total. A seção de padaria está abaixo da meta de vendas de encomendas.',
        risco: 'cauteloso', valores: 'Rede regional tradicional, que se apresenta como "o mercado do bairro".',
        incentivos: 'Preços e sortimento definidos pela central da rede; o gerente da loja é cobrado por fluxo e por perdas.',
        unanimidade: 'unida', restricoes: 'Contratos de compra centralizados; pouca autonomia da loja.',
        controladora: 'Que a padaria traga clientes todas as manhãs (pão francês barato) e, agora, que venda mais itens de margem maior.',
        papel: 'defesa', apego: 'A padaria existe desde a abertura da loja e é vista como parte da identidade do supermercado.'
      },
      hip: {
        si: 'Acredita que tem o melhor preço do bairro e que isso basta para ficar com os clientes.',
        industria: 'Acredita que cliente de padaria compra por conveniência e preço, e que encomenda é um negócio pequeno.',
        convencional: '"Padaria de supermercado vende o que está na prateleira."',
        sinais: { pos: 1, emoc: 0, fund: 1, dem: 2, riv: 2, conv: 2, filtro: 2 },
        sinais_notas: { riv: 'Trata a Bom Grão como "padaria de bairro" que só disputa o pão', dem: 'Considera encomendas um mercado pequeno' },
        cegos: 'Subestima o peso da confiança e da personalização nas encomendas e no café da manhã para empresas.'
      },
      hist: {
        desempenho: 'igual', fracassos: 'Tentou vender bolos decorados há alguns anos e desistiu por causa das perdas.',
        sucessos: 'Promoções de pão no início da manhã, que lotam a loja.', velocidade: 'lenta', estilo: 'racional',
        reacoes: 'Quando outra padaria abriu no bairro, respondeu com promoção de pão em poucas semanas.',
        lideres: 'Gerente da loja vindo da área de mercearia; diretoria da rede formada em compras.', conselheiros: ''
      },
      estr: {
        generica: 'custo', produto: 'Pão francês, pães e bolos padronizados da central de produção.', preco: 'Pão francês abaixo da média do bairro.',
        canais: 'Balcão da loja; nenhuma entrega.', operacoes: 'Compra centralizada de farinha e embalagens em grande volume.',
        marketing: 'Encartes semanais e promoções do pão.', mudancas: 'Anunciou uma linha de bolos "da casa" e testa encomendas pelo aplicativo da rede.'
      },
      cap: {
        areas: { prod: 1, dist: 0, mkt: 2, ops: 2, ped: 1, custo: 2, fin: 2, org: 1, ger: 1, port: 2, outros: 1 },
        areas_notas: { dist: 'Não entrega; atende só no balcão', custo: 'Compra em volume muito maior', fin: 'Rede com caixa para promoções' },
        sint: { rapida: 2, adapt: 0, folego: 2, cresc: 1 },
        centrais: 'Melhor em preço do pão e fluxo de clientes; pior em personalização e entrega.',
        cresc: 'Não se aplica diretamente: a seção é financiada pela rede.'
      },
      ofen: {
        satisfeito: 'nao', movimentos: 'Passar a aceitar encomendas de bolos pelo aplicativo da rede, produzidos na central.',
        forca: 'm', ganho: 'Vender mais itens de margem maior usando uma estrutura que a rede já paga.'
      },
      def: {
        linhas: [
          { tipo: 'jog', nome: 'Completar a linha com produtos industrializados', vul: 'b', prov: 'm', efi: 'a' },
          { tipo: 'jog', nome: 'Encomendas personalizadas com entrega', vul: 'a', prov: 'b', efi: 'b' },
          { tipo: 'jog', nome: 'Baixar o preço do pão francês', vul: 'b', prov: 'a', efi: 'a' },
          { tipo: 'jog', nome: 'Coffee break mensal para empresas vizinhas', vul: 'a', prov: 'b', efi: 'm' },
          { tipo: 'amb', nome: 'Alta forte no preço da farinha', vul: 'b', prov: 'b', efi: 'a' },
          { tipo: 'amb', nome: 'Queda das vendas do bairro numa recessão', vul: 'm', prov: 'm', efi: 'a' },
          { tipo: 'amb', nome: 'Clientes mais atentos a preço', vul: 'b', prov: 'b', efi: 'a' }
        ],
        botoes: 'O preço do pão francês e o movimento da loja pela manhã.'
      },
      perfil: {
        satisfeito: 'Não. A rede quer mais vendas de margem maior, e a seção está abaixo da meta de encomendas.',
        movimentos: 'Aceitar encomendas de bolos padronizados pelo aplicativo da rede.',
        vulneravel: 'Personalização, entrega e atendimento a empresas: a central só produz itens padronizados e a loja não entrega.',
        retaliacao: 'Qualquer ataque ao preço do pão francês ou ao fluxo da manhã.'
      },
      campo: {
        escolhido: 'Encomendas personalizadas com entrega e coffee break para empresas num raio de 1 km.',
        legado: 'Para personalizar, a rede teria de mudar a central de produção, montada para itens padronizados: motivos conflitantes com o modelo que dá custo baixo a ela.',
        evitar: 'Guerra de preço no pão francês e ampliar a linha de industrializados.'
      },
      intel: {
        fontes: { vendas: 2, canais: 1, produto: 1, eventos: 0, site: 2, vagas: 0, aval: 1, impr: 1, docs: 0 },
        responsavel: 'A dona da padaria', frequencia: 'trimestral',
        comunicacao: 'Uma página revisada a cada trimestre, lida junto com a confeiteira antes de definir o cardápio de encomendas.', limites: 'sim'
      }
    };
  }

  /* ---------- desenho ---------- */
  function feito(id) {
    var d = dados();
    function algum(o) { return !!(o && Object.keys(o).some(function (k) { return o[k] && typeof o[k] !== 'object'; })); }
    if (id === 'base') return !!(d.concorrente && d.tipo);
    if (id === 'metas') return algum(d.metas);
    if (id === 'hip') return !!(pegar(d, 'hip.si') || pegar(d, 'hip.industria') || cegos().n >= 3);
    if (id === 'hist') return algum(d.hist);
    if (id === 'estr') return algum(d.estr);
    if (id === 'cap') return forca().n >= 6;
    if (id === 'ofen') return !!(pegar(d, 'ofen.satisfeito') || pegar(d, 'ofen.movimentos'));
    if (id === 'def') return ranking().length >= 1;
    if (id === 'campo') return !!(pegar(d, 'campo.escolhido') || algum(d.perfil));
    if (id === 'intel') return !!(pegar(d, 'intel.responsavel') || indice(FONTES, pegar(d, 'intel.fontes') || {}).n >= 3);
    return false;
  }
  function desenharBarra() {
    raiz.querySelector('[data-conc-sel]').innerHTML = BD.lista.map(function (x) {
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
    raiz = document.getElementById('concorr');
    if (!raiz) return;
    carregar();
    raiz.innerHTML =
      '<div class="diag-barra"><label for="conc-sel">Concorrente</label><select class="campo" id="conc-sel" data-conc-sel style="width:auto;flex:1;min-width:180px"></select>' +
      '<button type="button" class="btn btn-sec" data-acao="novo">+ Nova</button><button type="button" class="btn btn-sec" data-acao="duplicar">Duplicar</button>' +
      '<button type="button" class="btn btn-sec" data-acao="exemplo">Carregar exemplo</button><button type="button" class="btn btn-sec" data-acao="excluir" style="color:var(--laranja-ink)">Excluir</button></div>' +
      '<nav class="diag-passos" data-passos aria-label="Passos da análise"></nav><div class="diag-passo" data-passo></div>';
    desenhar();

    var tmr;
    raiz.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      if (k.indexOf('def.linhas.') === 0) linhas();
      por(dados(), k, e.target.value);
      if (k === 'concorrente' || k === 'empresa') { atual().nome = nomeAnalise(dados()); desenharBarra(); }
      clearTimeout(tmr); tmr = setTimeout(function () { gravar(); desenharPassos(); pintarLeituras(); }, 350);
    });
    raiz.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-conc-sel')) { BD.atual = e.target.value; passo = 0; gravar(); desenhar(); }
    });
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      var d = dados();
      if (b.hasAttribute('data-ir')) { var n = parseInt(b.getAttribute('data-ir'), 10); if (n >= 0 && n < PASSOS.length) { passo = n; desenhar(); raiz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } return; }
      if (b.hasAttribute('data-item')) {
        var cam = b.getAttribute('data-item') + '.' + b.getAttribute('data-id'), val = Number(b.getAttribute('data-val'));
        por(d, cam, pegar(d, cam) === val ? null : val);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x === b && pegar(d, cam) != null; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); pintarLeituras(); desenharPassos(); return;
      }
      if (b.hasAttribute('data-esc')) {
        var c = b.getAttribute('data-esc'), v = b.getAttribute('data-v');
        if (c.indexOf('def.linhas.') === 0) linhas();
        por(d, c, pegar(d, c) === v ? null : v);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-v') === pegar(d, c); x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        if (c === 'tipo') { gravar(); desenhar(); return; }
        gravar(); desenharPassos(); pintarLeituras(); return;
      }
      var acao = b.getAttribute('data-acao');
      if (acao === 'importar') {
        var sel = raiz.querySelector('#k-imp'), src = estrategiasCap2().filter(function (x) { return x.id === sel.value; })[0];
        if (!src) return;
        var dd = src.dados || {};
        if (dd.empresa) d.empresa = dd.empresa;
        if (dd.industria) d.industria = dd.industria;
        var ee = pegar(dd, 'escolha.estr');
        if (ee && ESTR[ee]) d.estrPropria = ESTR[ee] + (pegar(dd, 'alvo.segmento') ? ': ' + pegar(dd, 'alvo.segmento') : '');
        d.origem = src.id; atual().nome = nomeAnalise(d);
        gravar(); desenhar(); EC.aviso('Empresa, indústria e estratégia importadas da análise do Capítulo 2.');
      } else if (acao === 'add-jog' || acao === 'add-amb') {
        linhas().push({ tipo: acao === 'add-jog' ? 'jog' : 'amb', nome: '' }); gravar(); desenhar();
      } else if (acao === 'del-linha') {
        linhas().splice(parseInt(b.getAttribute('data-i'), 10), 1); gravar(); desenhar();
      } else if (acao === 'novo') {
        var nome = prompt('Nome do concorrente para a nova análise:', ''); if (nome == null) return;
        var base = { concorrente: nome.trim() || 'Novo concorrente' };
        ['empresa', 'industria', 'estrPropria'].forEach(function (k) { if (d[k]) base[k] = d[k]; });
        novo(nomeAnalise(base), false, base); desenhar(); EC.aviso('Nova análise criada.');
      } else if (acao === 'duplicar') { var cp = JSON.parse(JSON.stringify(d)); cp.concorrente = (cp.concorrente || 'Concorrente') + ' (cópia)'; novo(nomeAnalise(cp), false, cp); desenhar(); EC.aviso('Cópia criada.'); }
      else if (acao === 'exemplo') { var ex = exemplo(); novo(nomeAnalise(ex), false, ex); desenhar(); EC.aviso('Exemplo carregado como uma análise nova.'); }
      else if (acao === 'excluir') {
        if (!confirm('Excluir a análise "' + (atual().nome || '') + '"? Esta ação não pode ser desfeita.')) return;
        BD.lista = BD.lista.filter(function (x) { return x.id !== BD.atual; });
        if (!BD.lista.length) novo('Concorrente 1', true);
        BD.atual = BD.lista[0].id; passo = 0; gravar(); desenhar();
      }
      var r = b.getAttribute('data-acao-rel');
      if (r === 'imprimir') {
        document.body.classList.add('imprimir-relatorio'); window.print();
        setTimeout(function () { document.body.classList.remove('imprimir-relatorio'); }, 500);
      } else if (r === 'baixar') {
        EC.baixar('concorrente-' + (d.concorrente || 'analise').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md', relatorioTexto(), 'text/markdown;charset=utf-8');
      } else if (r === 'copiar') {
        if (navigator.clipboard) navigator.clipboard.writeText(relatorioTexto()).then(function () { EC.aviso('Texto copiado.'); }, function () { EC.aviso('Não foi possível copiar; use "Baixar texto".'); });
      }
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('imprimir-relatorio'); });
  }

  window.CONC = { forca: function () { return forca(); }, cegos: function () { return cegos(); }, ranking: function () { return ranking(); }, relatorioTexto: function () { return relatorioTexto(); } };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
