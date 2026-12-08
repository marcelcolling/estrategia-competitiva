/* =========================================================
   Manual de aplicação do Cap. 4: leitura dos sinais de um concorrente.
   Tudo fica no navegador.
   Chave: ec_v1::sinais = { atual, lista:[{id,nome,criado,atualizado,dados}] }
   dados.sinais = [{nome, data, tipo, meio, funcao, cred:{...}, tom:{...}, leitura}]
   Pode importar a linha de base de uma análise do Cap. 3 (ec_v1::concorrentes).
   ========================================================= */
(function () {
  'use strict';
  var EC = window.EC;

  /* ---------- listas (redação nossa; páginas do livro) ---------- */
  var TIPOS = {
    previo: 'Anúncio prévio de um movimento', depois: 'Anúncio de resultados ou ações depois do fato',
    industria: 'Comentário público sobre a indústria', proprio: 'Explicação das próprias jogadas',
    tatica: 'Tática comparada ao que era possível', implem: 'Maneira de implementar uma mudança',
    metas: 'Desvio das metas passadas', precedente: 'Desvio do precedente da indústria',
    cruzado: 'Contra-ataque cruzado', combate: 'Marca de combate', judicial: 'Ação judicial'
  };
  var MEIOS = {
    formal: 'Comunicado oficial ou fato relevante', investidores: 'Fala a investidores ou analistas',
    imprensa: 'Imprensa de negócios ou nacional', setorial: 'Imprensa, feira ou associação do setor',
    cadeia: 'Clientes, distribuidores ou fornecedores', publico: 'Comunicação ao público (encarte, site, redes)',
    mercado: 'Ação no mercado (preço, produto, canal)', rumor: 'Boato', justica: 'Processo judicial'
  };
  var FUNCOES = {
    preempcao: 'Preempção', ameaca: 'Ameaça ou aviso', teste: 'Teste de reação', humor: 'Agrado ou desagrado',
    conciliacao: 'Conciliação', simultaneo: 'Evitar movimentos simultâneos', financeiro: 'Mercado financeiro',
    interno: 'Apoio interno', hipoteses: 'Expor ou alinhar hipóteses', compromisso: 'Mostrar compromisso', naosei: 'Ainda não sei'
  };
  // cada item: [id, título, ajuda]
  var CRED = [
    ['custo', 'Já há gasto ou compromisso difícil de desfazer (contrato, terreno, máquinas, contratações)', 'p. 79, nota 5'],
    ['publico', 'Foi feito num meio formal, para um público amplo', 'p. 80'],
    ['historia', 'O concorrente costuma cumprir o que anuncia', 'p. 86'],
    ['coerente', 'É coerente com as metas e as capacidades da linha de base', 'pp. 75–76']
  ];
  var CRED_OPS = [['Sim', 2, 'medio'], ['Em parte', 1, 'medio'], ['Não', 0, 'medio']];
  var TOM = [
    ['dano', 'Entre as opções que tinha, escolheu a que mais prejudica os rivais', 'p. 83'],
    ['centro', 'Atinge o centro do nosso negócio ou os nossos clientes-chave', 'p. 83'],
    ['surpresa', 'Veio de surpresa, sem aviso, ou numa época incomum', 'pp. 79 e 83'],
    ['precedente', 'Foge do precedente da indústria', 'p. 84']
  ];
  var TOM_OPS = [['Sim', 2, 'ruim'], ['Em parte', 1, 'medio'], ['Não', 0, 'bom']];
  var HIST = [
    ['campo', 'Certas atividades da equipe de vendas ou das lojas antecedem uma mudança de produto?', 'p. 86'],
    ['evento', 'Os lançamentos acontecem depois de um evento fixo (convenção, feira, encarte)?', 'p. 86'],
    ['preco', 'Mudanças de preço na linha atual antecedem um lançamento?', 'p. 86'],
    ['capac', 'Ele anuncia ampliação quando a ocupação da capacidade passa de certo nível?', 'p. 86']
  ];
  var HIST_OPS = [['Sim', 2, 'medio'], ['Não', 0, 'medio'], ['Não sei', 1, 'medio']];
  var FONTES = [
    ['comunicados', 'Comunicados, fatos relevantes e relatórios', 'Anúncios formais e depois do fato'],
    ['investidores', 'Teleconferências e falas a investidores', 'Metas e anúncios para o mercado financeiro'],
    ['imprensa', 'Imprensa de negócios e entrevistas', 'Comentários sobre a indústria e sobre as próprias jogadas'],
    ['setorial', 'Revistas, feiras e associações do setor', 'Anúncios dirigidos à indústria'],
    ['cadeia', 'Clientes, distribuidores e fornecedores em comum', 'Explicações que circulam pela indústria'],
    ['precos', 'Site, lojas, encartes e tabelas de preço', 'A maneira como as mudanças são implementadas'],
    ['justica', 'Processos judiciais e administrativos', 'Ações judiciais como sinal'],
    ['vagas', 'Vagas e redes profissionais', 'Pistas de mudança antes do anúncio']
  ];
  var FONTE_OPS = [['Já acompanho', 2, 'bom'], ['Vou acompanhar', 1, 'medio'], ['Não se aplica', 0, 'medio']];
  var QUAD = {
    seria: ['Ameaça séria', 'Crível e agressivo: prepare a resposta e veja onde ele é vulnerável (Capítulo 3).'],
    blefe: ['Possível blefe ou aviso', 'Agressivo, mas pouco comprometido: teste antes de reagir e não gaste recursos contra uma ameaça que talvez não exista (p. 80).'],
    real: ['Movimento real, sem intenção de ataque', 'Crível, mas sem mirar vocês: acompanhe, ajuste-se e evite provocar (p. 79).'],
    ruido: ['Ruído ou teste', 'Pouco comprometido e pouco agressivo: registre e vigie. Pode ser um teste de reação (p. 77).']
  };
  var RESP = { registrar: 'Só registrar', vigiar: 'Vigiar de perto', testar: 'Testar antes de reagir', responder: 'Responder' };
  var CUMPRE = { sempre: 'Quase sempre', parte: 'Às vezes', raro: 'Raramente', nao: 'Não sei' };
  var PASSOS = [
    { id: 'base', t: 'Linha de base' }, { id: 'hist', t: 'História dos sinais' }, { id: 'reg', t: 'Registro de sinais' },
    { id: 'cred', t: 'Blefe ou compromisso?' }, { id: 'tom', t: 'Agressivo ou conciliador?' }, { id: 'mapa', t: 'Mapa dos sinais' },
    { id: 'resp', t: 'Nossa resposta' }, { id: 'rotina', t: 'Rotina de vigilância' }, { id: 'rel', t: 'Relatório' }
  ];

  /* ---------- armazenamento ---------- */
  var BD, raiz, passo = 0;
  function carregar() {
    BD = EC.ler('sinais', null);
    if (!BD || !Array.isArray(BD.lista)) BD = { atual: null, lista: [] };
    if (!BD.lista.length) novo('Concorrente 1', true);
    if (!atual()) BD.atual = BD.lista[0].id;
  }
  function gravar() { var d = atual(); if (d) d.atualizado = new Date().toISOString(); EC.gravar('sinais', BD); }
  function atual() { for (var i = 0; i < BD.lista.length; i++) if (BD.lista[i].id === BD.atual) return BD.lista[i]; return null; }
  function dados() { var d = atual(); if (!d.dados) d.dados = {}; return d.dados; }
  function novo(nome, silencioso, base) {
    var d = { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: nome, criado: new Date().toISOString(), atualizado: new Date().toISOString(), dados: base || { concorrente: nome } };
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
  function lista() { var d = dados(); if (!Array.isArray(d.sinais)) d.sinais = []; return d.sinais; }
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
  function cred(s) { return indice(CRED, s && s.cred); }
  function agr(s) { return indice(TOM, s && s.tom); }
  function quadrante(c, a) {
    if (c == null || a == null) return null;
    return c >= 0.5 ? (a >= 0.5 ? 'seria' : 'real') : (a >= 0.5 ? 'blefe' : 'ruido');
  }
  function mapa() {
    return lista().map(function (s, i) {
      var c = cred(s).v, a = agr(s).v;
      return { i: i, nome: s.nome || 'Sinal sem descrição', cred: c, agr: a, quad: quadrante(c, a) };
    });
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
  function seletor(c, ops, rot, id) {
    var v = pegar(dados(), c) || '';
    return '<div><label for="' + id + '">' + rot + '</label><select class="campo" id="' + id + '" data-k="' + c + '"><option value="">Escolha…</option>' +
      Object.keys(ops).map(function (k) { return '<option value="' + k + '"' + (v === k ? ' selected' : '') + '>' + esc(ops[k]) + '</option>'; }).join('') + '</select></div>';
  }
  function itens(base, lst, ops, comNota) {
    var r = pegar(dados(), base) || {}, notas = pegar(dados(), base + '_notas') || {};
    return lst.map(function (it) {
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
  function htmlLinhaSinal(s, i) {
    return '<div class="det sin-linha"><div class="det-t"><input class="campo" data-k="sinais.' + i + '.nome" value="' + esc(s.nome || '') + '" aria-label="Sinal ' + (i + 1) + '" placeholder="O que foi visto ou ouvido (fato, não interpretação)">' +
      '<small>Sinal ' + (i + 1) + ' · <button type="button" class="sin-del" data-acao="del-sinal" data-i="' + i + '">remover</button></small>' +
      '<div class="sin-campos"><div><label for="k-sd' + i + '">Quando</label><input class="campo" id="k-sd' + i + '" data-k="sinais.' + i + '.data" value="' + esc(s.data || '') + '" placeholder="Ex.: set/2026"></div>' +
      seletor('sinais.' + i + '.tipo', TIPOS, 'Forma de sinal', 'k-st' + i) + seletor('sinais.' + i + '.meio', MEIOS, 'Meio', 'k-sm' + i) + '</div></div></div>';
  }
  function htmlSel(i) {
    var l = lista();
    return '<div class="sin-lista-sel"><label for="k-sel">Sinal em análise</label><select class="campo" id="k-sel" data-sel-sinal>' +
      l.map(function (s, j) { return '<option value="' + j + '"' + (j === i ? ' selected' : '') + '>' + (j + 1) + '. ' + esc(s.nome || 'Sinal sem descrição') + '</option>'; }).join('') + '</select></div>';
  }
  function semSinais() { return '<p class="vazio">Registre pelo menos um sinal no passo 3 para avaliá-lo aqui.</p>'; }
  function htmlMapa() {
    var m = mapa().filter(function (x) { return x.quad; });
    if (!m.length) return '<p class="vazio">Avalie a credibilidade (passo 4) e a agressividade (passo 5) de pelo menos um sinal para vê-lo no mapa.</p>';
    function cel(q) {
      var it = m.filter(function (x) { return x.quad === q; });
      return '<div class="sm-cel sm-' + q + '"><h6>' + QUAD[q][0] + '</h6><p>' + QUAD[q][1] + '</p>' +
        (it.length ? '<ul>' + it.map(function (x) { return '<li>' + esc(x.nome) + ' <small>(' + pct(x.cred) + ' · ' + pct(x.agr) + ')</small></li>'; }).join('') + '</ul>' : '') + '</div>';
    }
    return '<div class="sin-mapa" role="group" aria-label="Mapa dos sinais">' +
      '<span class="sm-eixo sm-eixo-v sm-a1">Mais agressivo</span><span class="sm-eixo sm-eixo-v sm-a2">Mais conciliador</span>' +
      cel('blefe') + cel('seria') + cel('ruido') + cel('real') +
      '<span class="sm-eixo sm-b1">Menos crível</span><span class="sm-eixo sm-b2">Mais crível</span></div>' +
      '<p class="fonte-ref">Entre parênteses: credibilidade · agressividade. O corte em 50% é uma convenção do guia; a classificação final é sua.</p>';
  }

  function concorrentesCap3() {
    var bd = EC.ler('concorrentes', null);
    return bd && Array.isArray(bd.lista) ? bd.lista : [];
  }

  /* ---------- passos ---------- */
  function htmlPasso(id) {
    var d = dados(), i, s;
    switch (id) {
      case 'base':
        var cs = concorrentesCap3();
        return '<p class="ajuda">Sinais só fazem sentido sobre uma análise de base do concorrente (pp. 75–76). Se você fez a análise do Capítulo 3 neste navegador, importe-a: o resumo abaixo é preenchido com as metas, as hipóteses, o perfil de resposta e os botões quentes.</p>' +
          (cs.length ? '<div class="diag-barra" style="margin-bottom:1rem"><label for="k-imp">Análise do Cap. 3</label><select class="campo" id="k-imp" style="width:auto;flex:1;min-width:180px">' +
            cs.map(function (x) { return '<option value="' + x.id + '">' + esc(x.nome || 'Sem nome') + '</option>'; }).join('') +
            '</select><button type="button" class="btn btn-sec" data-acao="importar">Importar</button></div>' : '<p class="vazio">Nenhuma análise de concorrente do Capítulo 3 neste navegador. Você pode preencher o resumo à mão ou fazer a análise e importar depois.</p>') +
          '<div class="campos-2">' + texto('empresa', 'Sua empresa', '', 1, 'Ex.: Padaria Bom Grão') + texto('concorrente', 'Concorrente cujos sinais você vai ler', 'Dá o nome à leitura.', 1) + '</div>' +
          texto('industria', 'Qual é a indústria?', '', 2) +
          '<h5 style="margin:1.2rem 0 0.2rem">Resumo da análise de base</h5>' +
          texto('base.metas', 'O que ele quer (metas)', 'Inclui o que a controladora espera, se houver.', 2) +
          texto('base.hipoteses', 'Em que ele acredita (hipóteses)', 'Sobre si mesmo e sobre a indústria.', 2) +
          texto('base.satisfeito', 'Ele está satisfeito com a posição atual?', '', 1) +
          texto('base.movimentos', 'Jogadas que você espera dele', 'O perfil de resposta do Capítulo 3.', 2) +
          texto('base.botoes', 'Botões quentes', 'Onde uma ameaça provoca resposta desproporcional.', 2) +
          texto('base.capacidades', 'Em que ele é melhor e em que é pior', '', 2);
      case 'hist':
        return '<p class="ajuda">A relação entre o que ele anunciou e o que fez melhora muito a leitura dos sinais (p. 86). Procure também os sinais que ele dá sem querer antes de mudar.</p>' +
          escolha('hist.cumpre', 'Ele costuma cumprir o que anuncia?', CUMPRE) +
          texto('hist.anuncios', 'Anúncios passados e o que aconteceu com eles', 'Ex.: anunciou X em tal meio; cumpriu, cumpriu em parte ou não cumpriu.', 3) +
          '<h5 style="margin:1.2rem 0 0.2rem">Sinais inconscientes</h5><p class="fonte-ref">As perguntas de Porter (p. 86). Anote a evidência quando souber.</p>' +
          itens('hist.padroes', HIST, HIST_OPS, true) +
          texto('hist.inconscientes', 'Que padrão costuma anteceder as mudanças dele?', 'Contratações, eventos, testes numa loja ou região, mudanças de preço.', 2);
      case 'reg':
        var l = lista();
        return '<p class="ajuda">Registre cada sinal como um fato: o que foi visto ou ouvido, quando e por qual meio. A interpretação vem nos passos seguintes. As onze formas de sinal estão no módulo 2.</p>' +
          (l.length ? l.map(htmlLinhaSinal).join('') : '<p class="vazio">Nenhum sinal registrado ainda.</p>') +
          '<div class="mod-fim-acoes" style="margin:0.8rem 0"><button type="button" class="btn btn-sec" data-acao="add-sinal">+ Sinal</button></div>';
      case 'cred':
        i = selAtual(); if (i < 0) return semSinais(); s = lista()[i];
        return '<p class="ajuda">O sinal vai mesmo acontecer, ou pode ser um blefe (pp. 79–80)? Avalie cada sinal pelos quatro critérios e diga para que ele parece servir.</p>' + htmlSel(i) +
          '<div class="campo-g"><label for="k-sf">Função provável</label><select class="campo" id="k-sf" data-k="sinais.' + i + '.funcao"><option value="">Escolha…</option>' +
          Object.keys(FUNCOES).map(function (k) { return '<option value="' + k + '"' + (s.funcao === k ? ' selected' : '') + '>' + FUNCOES[k] + '</option>'; }).join('') + '</select></div>' +
          itens('sinais.' + i + '.cred', CRED, CRED_OPS) +
          '<div class="sintese-graf" data-medidores="cred"></div>';
      case 'tom':
        i = selAtual(); if (i < 0) return semSinais(); s = lista()[i];
        return '<p class="ajuda">A intenção é punir ou ajustar? Use as pistas das pp. 79 e 83–84. "Sim" puxa a leitura para o lado agressivo.</p>' + htmlSel(i) +
          itens('sinais.' + i + '.tom', TOM, TOM_OPS) +
          '<div class="sintese-graf" data-medidores="tom"></div>' +
          texto('sinais.' + i + '.leitura', 'Sua leitura deste sinal', 'O que ele provavelmente quer dizer, comparado com a linha de base.', 2);
      case 'mapa':
        return '<p class="ajuda">Os sinais avaliados, por credibilidade e agressividade. Olhe o conjunto: os sinais confirmam a linha de base ou apontam uma mudança?</p>' +
          '<div data-mapa></div>' +
          escolha('mapa.desvio', 'Algum sinal se afasta das metas passadas dele?', { sim: 'Sim', nao: 'Não' }) +
          (d.mapa && d.mapa.desvio === 'sim' ? '<div class="sugestao"><p><strong>Período de atenção intensa (p. 84).</strong> Um desvio das metas passadas pode indicar uma mudança grande de metas ou hipóteses. Revise a análise do Capítulo 3.</p></div>' : '') +
          texto('mapa.padrao', 'O que os sinais dizem juntos?', 'Confirmam ou contrariam a linha de base? Há sinais contraditórios entre si?', 3);
      case 'resp':
        return '<p class="ajuda">O que fazer com o que você leu, e que sinais a sua empresa vai mandar.</p>' +
          '<div class="grade" style="margin-bottom:0.6rem"><div class="cartao"><h5>Ameaça séria</h5><p>Prepare a resposta no terreno escolhido no Capítulo 3.</p></div><div class="cartao"><h5>Possível blefe</h5><p>Teste antes de gastar. Um contra-ataque cruzado ou uma marca de combate podem servir de aviso (pp. 84–85).</p></div><div class="cartao"><h5>Movimento real ou ruído</h5><p>Ajuste-se e vigie, sem provocar.</p></div></div>' +
          escolha('resp.tipo', 'Postura geral diante desses sinais', RESP) +
          texto('resp.acao', 'O que a sua empresa vai fazer', '', 3) +
          texto('resp.cruzado', 'Se for preciso responder, há como fazê-lo em outro mercado ou linha dele?', 'Vocês têm uma pequena posição ali? (p. 85)', 2) +
          texto('resp.nossos', 'Que sinais a sua empresa vai mandar, e por qual meio?', 'Um anúncio conciliador, um compromisso público, o silêncio? (pp. 78–80)', 2) +
          texto('resp.cuidado', 'O que a sua comunicação pode estar sinalizando sem querer?', 'Falas a investidores, clientes, fornecedores e imprensa (p. 78).', 2) +
          escolha('resp.limites', 'Limites legais combinados com a equipe', { sim: 'Sim: ler os sinais, nunca usar anúncios ou falas para combinar preços ou dividir mercados' });
      case 'rotina':
        return '<p class="ajuda">Uma rotina evita os dois erros: ignorar os sinais e se distrair com eles (p. 87). Marque as fontes que vai acompanhar.</p>' +
          itens('rotina.fontes', FONTES, FONTE_OPS) +
          '<div class="campos-2">' + texto('rotina.responsavel', 'Quem acompanha', '', 1) + '<div class="campo-g"><label>Frequência</label>' + botoes('rotina.frequencia', { semanal: 'Semanal', mensal: 'Mensal', trimestral: 'Trimestral' }) + '</div></div>' +
          texto('rotina.tempo', 'Quanto tempo isso vai tomar, e quando a leitura chega a quem decide?', '', 2) +
          escolha('rotina.foco', 'Como está o equilíbrio hoje?', { equilibrio: 'A leitura de sinais alimenta a estratégia', excesso: 'Gastamos tempo demais tentando adivinhar os rivais', ignorar: 'Ignoramos os sinais' });
      case 'rel':
        return '<p class="ajuda">Confira o resumo. Você pode imprimir ou salvar em PDF, baixar o texto ou copiar para colar em outro documento.</p>' +
          '<div class="mod-fim-acoes" style="margin:0 0 1rem"><button type="button" class="btn btn-prim" data-acao-rel="imprimir">Imprimir / salvar PDF</button>' +
          '<button type="button" class="btn btn-sec" data-acao-rel="baixar">Baixar texto (.md)</button><button type="button" class="btn btn-sec" data-acao-rel="copiar">Copiar texto</button></div>' +
          '<div class="relatorio-area"><div class="relatorio">' + relatorioHTML() + '</div></div>';
    }
    return '';
  }

  function pintarLeituras() {
    var m = raiz.querySelector('[data-medidores]'), i = selAtual();
    if (m && i >= 0) {
      var s = lista()[i];
      if (m.getAttribute('data-medidores') === 'cred') {
        var c = cred(s);
        m.innerHTML = linhaMedidor('Credibilidade', c.v, 'var(--azul-graf)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + c.n + ' de ' + c.total + ' critérios avaliados. Abaixo de 50%, trate o sinal como possível blefe ou teste.</p>';
      } else {
        var a = agr(s);
        m.innerHTML = linhaMedidor('Agressividade', a.v, 'var(--laranja)') +
          '<p class="fonte-ref" style="margin-top:0.3rem !important">' + a.n + ' de ' + a.total + ' pistas avaliadas. 0% = claramente conciliador; 100% = claramente agressivo.</p>';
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
    h += '<h5>Sinais de ' + esc(d.concorrente || 'Concorrente') + '</h5>';
    h += '<p class="fonte-ref">Leitura de sinais de mercado com base no Cap. 4 de Competitive Strategy (Porter, 1980)' + (d.empresa ? ', do ponto de vista de ' + esc(d.empresa) : '') + '. Gerado em ' + new Date().toLocaleDateString('pt-BR') + '.</p>';
    h += bloco('Indústria', d.industria);
    var b = d.base || {};
    if (Object.keys(b).some(function (k) { return b[k]; })) {
      h += '<h5>Linha de base</h5>' + bloco('Metas', b.metas) + bloco('Hipóteses', b.hipoteses) + bloco('Satisfeito com a posição', b.satisfeito) +
        bloco('Jogadas esperadas', b.movimentos) + bloco('Botões quentes', b.botoes) + bloco('Melhor e pior área', b.capacidades);
    }
    var hs = d.hist || {}, pd = hs.padroes || {}, pn = hs.padroes_notas || {};
    var rotH = { 2: 'Sim', 0: 'Não', 1: 'Não sei' };
    var temH = HIST.filter(function (x) { return pd[x[0]] != null; });
    if (hs.cumpre || hs.anuncios || temH.length || hs.inconscientes) {
      h += '<h5>História dos sinais</h5>' + bloco('Cumpre o que anuncia', op(CUMPRE, hs.cumpre)) + bloco('Anúncios passados', hs.anuncios);
      if (temH.length) h += '<table><tr><th>Pergunta</th><th>Resposta</th><th>Evidência</th></tr>' + temH.map(function (x) {
        return '<tr><td>' + x[1] + '</td><td>' + rotH[pd[x[0]]] + '</td><td>' + esc(pn[x[0]] || '') + '</td></tr>';
      }).join('') + '</table>';
      h += bloco('Padrão que antecede as mudanças', hs.inconscientes);
    }
    var l = lista();
    if (l.length) {
      h += '<h5>Sinais registrados</h5><table><tr><th>Sinal</th><th>Forma</th><th>Meio</th><th>Função provável</th><th>Credibilidade</th><th>Agressividade</th><th>Leitura</th></tr>' + l.map(function (s) {
        var c = cred(s).v, a = agr(s).v, q = quadrante(c, a);
        return '<tr><td>' + esc(s.nome || '') + (s.data ? ' (' + esc(s.data) + ')' : '') + '</td><td>' + op(TIPOS, s.tipo) + '</td><td>' + op(MEIOS, s.meio) + '</td><td>' + op(FUNCOES, s.funcao) +
          '</td><td>' + pct(c) + '</td><td>' + pct(a) + '</td><td>' + (q ? QUAD[q][0] + '. ' : '') + esc(s.leitura || '') + '</td></tr>';
      }).join('') + '</table>';
    }
    var mp = d.mapa || {};
    h += bloco('O que os sinais dizem juntos', mp.padrao) + (mp.desvio === 'sim' ? bloco('Atenção', 'há sinal de desvio das metas passadas: período de atenção intensa (p. 84)') : '');
    var r = d.resp || {};
    if (Object.keys(r).some(function (k) { return r[k]; })) {
      h += '<h5>Nossa resposta</h5>' + bloco('Postura', op(RESP, r.tipo)) + bloco('O que vamos fazer', r.acao) + bloco('Resposta em outro mercado', r.cruzado) +
        bloco('Sinais que vamos mandar', r.nossos) + bloco('Cuidados com a nossa comunicação', r.cuidado) +
        (r.limites === 'sim' ? bloco('Limites', 'combinado com a equipe: ler os sinais, nunca combinar preços ou dividir mercados') : '');
    }
    var ro = d.rotina || {}, fo = ro.fontes || {};
    var usadas = FONTES.filter(function (x) { return Number(fo[x[0]]) > 0; }).map(function (x) { return x[1] + (Number(fo[x[0]]) === 1 ? ' (a iniciar)' : ''); });
    if (usadas.length || ro.responsavel || ro.tempo || ro.foco) {
      h += '<h5>Rotina de vigilância</h5>' + bloco('Fontes', usadas.join('; ')) + bloco('Quem acompanha', ro.responsavel) +
        bloco('Frequência', op({ semanal: 'semanal', mensal: 'mensal', trimestral: 'trimestral' }, ro.frequencia)) + bloco('Tempo e comunicação', ro.tempo) +
        bloco('Equilíbrio', op({ equilibrio: 'a leitura de sinais alimenta a estratégia', excesso: 'tempo demais tentando adivinhar os rivais', ignorar: 'os sinais estão sendo ignorados' }, ro.foco));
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
    return '# Leitura de sinais de mercado\n' + out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* ---------- exemplo: a Padaria Bom Grão lê os sinais do Supermercado Central (continua o caso dos Caps. 1 a 3) ---------- */
  function exemplo() {
    return {
      empresa: 'Padaria Bom Grão (exemplo)', concorrente: 'Seção de padaria do Supermercado Central',
      industria: 'Padarias e confeitarias que atendem o bairro, incluindo as seções de padaria dos supermercados próximos.',
      base: {
        metas: 'A rede quer que a padaria traga clientes todas as manhãs (pão francês barato) e, agora, que venda mais itens de margem maior.',
        hipoteses: 'Acredita que cliente de padaria compra por conveniência e preço, e que encomenda é um negócio pequeno.',
        satisfeito: 'Não: a seção está abaixo da meta de encomendas.',
        movimentos: 'Aceitar encomendas de bolos padronizados pelo aplicativo da rede.',
        botoes: 'O preço do pão francês e o movimento da loja pela manhã.',
        capacidades: 'Melhor em preço do pão e fluxo de clientes; pior em personalização e entrega.'
      },
      hist: {
        cumpre: 'parte',
        anuncios: 'Anunciou bolos decorados há alguns anos e desistiu por causa das perdas. As promoções de pão anunciadas no encarte sempre aconteceram.',
        padroes: { campo: 2, evento: 2, preco: 1, capac: 0 },
        padroes_notas: { campo: 'Antes de mudar a padaria em todas as lojas, a rede testa numa loja só.', evento: 'Novidades entram no encarte de domingo.' },
        inconscientes: 'Um teste numa loja só costuma anteceder mudanças em toda a rede.'
      },
      sinais: [
        { nome: 'Encarte e aplicativo da rede anunciam: "em breve, encomende o seu bolo pelo app"', data: 'set/2026', tipo: 'previo', meio: 'publico', funcao: 'teste',
          cred: { custo: 1, publico: 2, historia: 1, coerente: 2 }, tom: { dano: 0, centro: 2, surpresa: 0, precedente: 1 },
          leitura: 'Deve acontecer: é coerente com a meta de vender itens de margem maior. Anunciado com antecedência e para clientes, não parece mirar a Bom Grão. Pode ser também um teste de reação.' },
        { nome: 'O gerente comentou com o fornecedor de farinha, comum às duas, que encomenda personalizada "dá mais trabalho do que lucro"', data: 'out/2026', tipo: 'industria', meio: 'cadeia', funcao: 'hipoteses',
          cred: { custo: 0, publico: 0, historia: 1, coerente: 2 }, tom: { dano: 0, centro: 0, surpresa: 0, precedente: 0 },
          leitura: 'Confirma a hipótese do Capítulo 3: a rede não vê a personalização como prioridade.' },
        { nome: 'Bolo de pote barato, com embalagem parecida com a da Bom Grão, só na loja do bairro e sem divulgação', data: 'nov/2026', tipo: 'combate', meio: 'mercado', funcao: 'ameaca',
          cred: { custo: 0, publico: 0, historia: 1, coerente: 2 }, tom: { dano: 1, centro: 2, surpresa: 2, precedente: 1 },
          leitura: 'Lembra uma marca de combate lançada com pouco esforço, antes de um ataque sério: um aviso. Vigiar se ganha divulgação ou chega a outras lojas.' }
      ],
      sel: 0,
      mapa: { desvio: 'nao', padrao: 'Os sinais confirmam a linha de base: a rede quer vender encomendas, mas de bolos padronizados, e ainda vê a personalização como pouco lucrativa. O bolo de pote parece um aviso, não o início de uma guerra.' },
      resp: {
        tipo: 'vigiar',
        acao: 'Não responder com preço. Seguir com encomendas personalizadas e coffee break com entrega; acompanhar se o bolo de pote ganha divulgação ou chega a outras lojas.',
        cruzado: 'Não se aplica: a Bom Grão não atua nos outros mercados da rede.',
        nossos: 'Divulgar aos clientes de empresas o cardápio de encomendas, sem falar do preço do pão, para não ser lida como ataque ao botão quente da rede.',
        cuidado: 'Evitar comentar com fornecedores comuns planos que possam ser lidos como provocação.', limites: 'sim'
      },
      rotina: {
        fontes: { comunicados: 0, investidores: 0, imprensa: 1, setorial: 0, cadeia: 2, precos: 2, justica: 0, vagas: 1 },
        responsavel: 'A dona da padaria', frequencia: 'semanal',
        tempo: 'Meia hora por semana para olhar o encarte e o aplicativo da rede, e uma conversa por mês com os fornecedores. A leitura entra na revisão trimestral do cardápio de encomendas.',
        foco: 'equilibrio'
      }
    };
  }

  /* ---------- desenho ---------- */
  function feito(id) {
    var d = dados(), l = lista();
    function algum(o) { return !!(o && Object.keys(o).some(function (k) { return o[k] && typeof o[k] !== 'object'; })); }
    if (id === 'base') return !!(d.concorrente && algum(d.base));
    if (id === 'hist') return !!(pegar(d, 'hist.cumpre') || pegar(d, 'hist.anuncios'));
    if (id === 'reg') return l.some(function (s) { return s.nome; });
    if (id === 'cred') return l.some(function (s) { return cred(s).n >= 2; });
    if (id === 'tom') return l.some(function (s) { return agr(s).n >= 2; });
    if (id === 'mapa') return !!pegar(d, 'mapa.padrao');
    if (id === 'resp') return !!(pegar(d, 'resp.tipo') || pegar(d, 'resp.acao'));
    if (id === 'rotina') return !!(pegar(d, 'rotina.responsavel') || indice(FONTES, pegar(d, 'rotina.fontes') || {}).n >= 3);
    return false;
  }
  function desenharBarra() {
    raiz.querySelector('[data-sin-sel]').innerHTML = BD.lista.map(function (x) {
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
    raiz = document.getElementById('sinais');
    if (!raiz) return;
    carregar();
    raiz.innerHTML =
      '<div class="diag-barra"><label for="sin-sel">Concorrente</label><select class="campo" id="sin-sel" data-sin-sel style="width:auto;flex:1;min-width:180px"></select>' +
      '<button type="button" class="btn btn-sec" data-acao="novo">+ Nova</button><button type="button" class="btn btn-sec" data-acao="duplicar">Duplicar</button>' +
      '<button type="button" class="btn btn-sec" data-acao="exemplo">Carregar exemplo</button><button type="button" class="btn btn-sec" data-acao="excluir" style="color:var(--laranja-ink)">Excluir</button></div>' +
      '<nav class="diag-passos" data-passos aria-label="Passos da leitura de sinais"></nav><div class="diag-passo" data-passo></div>';
    desenhar();

    var tmr;
    function aoEditar(e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      if (k.indexOf('sinais.') === 0) lista();
      por(dados(), k, e.target.value);
      if (k === 'concorrente' || k === 'empresa') { atual().nome = nomeAnalise(dados()); desenharBarra(); }
      clearTimeout(tmr); tmr = setTimeout(function () { gravar(); desenharPassos(); pintarLeituras(); }, 350);
    }
    raiz.addEventListener('input', aoEditar);
    raiz.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-sin-sel')) { BD.atual = e.target.value; passo = 0; gravar(); desenhar(); return; }
      if (e.target.hasAttribute('data-sel-sinal')) { dados().sel = parseInt(e.target.value, 10) || 0; gravar(); desenhar(); return; }
      if (e.target.tagName === 'SELECT') aoEditar(e);
    });
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      var d = dados();
      if (b.hasAttribute('data-ir')) { var n = parseInt(b.getAttribute('data-ir'), 10); if (n >= 0 && n < PASSOS.length) { passo = n; desenhar(); raiz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } return; }
      if (b.hasAttribute('data-item')) {
        var cam = b.getAttribute('data-item') + '.' + b.getAttribute('data-id'), val = Number(b.getAttribute('data-val'));
        if (cam.indexOf('sinais.') === 0) lista();
        por(d, cam, pegar(d, cam) === val ? null : val);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x === b && pegar(d, cam) != null; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); pintarLeituras(); desenharPassos(); return;
      }
      if (b.hasAttribute('data-esc')) {
        var c = b.getAttribute('data-esc'), v = b.getAttribute('data-v');
        por(d, c, pegar(d, c) === v ? null : v);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-v') === pegar(d, c); x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        if (c === 'mapa.desvio') { gravar(); desenhar(); return; }
        gravar(); desenharPassos(); pintarLeituras(); return;
      }
      var acao = b.getAttribute('data-acao');
      if (acao === 'importar') {
        var sel = raiz.querySelector('#k-imp'), src = concorrentesCap3().filter(function (x) { return x.id === sel.value; })[0];
        if (!src) return;
        var dd = src.dados || {}, rotS = { sim: 'Sim', parte: 'Em parte', nao: 'Não' };
        var junta = function () { return Array.prototype.slice.call(arguments).filter(function (x) { return x; }).join(' '); };
        if (dd.empresa) d.empresa = dd.empresa;
        if (dd.concorrente) d.concorrente = dd.concorrente;
        if (dd.industria) d.industria = dd.industria;
        d.base = d.base || {};
        var bm = junta(pegar(dd, 'metas.financeiras'), pegar(dd, 'metas.controladora'));
        var bh = junta(pegar(dd, 'hip.si'), pegar(dd, 'hip.industria'));
        var bs = pegar(dd, 'perfil.satisfeito') || rotS[pegar(dd, 'ofen.satisfeito')] || '';
        var bv = pegar(dd, 'perfil.movimentos') || pegar(dd, 'ofen.movimentos');
        var bb = pegar(dd, 'def.botoes') || pegar(dd, 'perfil.retaliacao');
        var bc = pegar(dd, 'cap.centrais');
        if (bm) d.base.metas = bm; if (bh) d.base.hipoteses = bh; if (bs) d.base.satisfeito = bs;
        if (bv) d.base.movimentos = bv; if (bb) d.base.botoes = bb; if (bc) d.base.capacidades = bc;
        d.origem = src.id; atual().nome = nomeAnalise(d);
        gravar(); desenhar(); EC.aviso('Linha de base importada da análise do Capítulo 3.');
      } else if (acao === 'add-sinal') {
        lista().push({ nome: '' }); d.sel = lista().length - 1; gravar(); desenhar();
        var ins = raiz.querySelectorAll('.sin-linha .det-t > input'); if (ins.length) ins[ins.length - 1].focus();
      } else if (acao === 'del-sinal') {
        lista().splice(parseInt(b.getAttribute('data-i'), 10), 1); d.sel = 0; gravar(); desenhar();
      } else if (acao === 'novo') {
        var nome = prompt('Nome do concorrente para a nova leitura de sinais:', ''); if (nome == null) return;
        var base = { concorrente: nome.trim() || 'Novo concorrente' };
        ['empresa', 'industria'].forEach(function (k) { if (d[k]) base[k] = d[k]; });
        novo(nomeAnalise(base), false, base); desenhar(); EC.aviso('Nova leitura criada.');
      } else if (acao === 'duplicar') { var cp = JSON.parse(JSON.stringify(d)); cp.concorrente = (cp.concorrente || 'Concorrente') + ' (cópia)'; novo(nomeAnalise(cp), false, cp); desenhar(); EC.aviso('Cópia criada.'); }
      else if (acao === 'exemplo') { var ex = exemplo(); novo(nomeAnalise(ex), false, ex); desenhar(); EC.aviso('Exemplo carregado como uma leitura nova.'); }
      else if (acao === 'excluir') {
        if (!confirm('Excluir a leitura "' + (atual().nome || '') + '"? Esta ação não pode ser desfeita.')) return;
        BD.lista = BD.lista.filter(function (x) { return x.id !== BD.atual; });
        if (!BD.lista.length) novo('Concorrente 1', true);
        BD.atual = BD.lista[0].id; passo = 0; gravar(); desenhar();
      }
      var r = b.getAttribute('data-acao-rel');
      if (r === 'imprimir') {
        document.body.classList.add('imprimir-relatorio'); window.print();
        setTimeout(function () { document.body.classList.remove('imprimir-relatorio'); }, 500);
      } else if (r === 'baixar') {
        EC.baixar('sinais-' + (d.concorrente || 'leitura').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md', relatorioTexto(), 'text/markdown;charset=utf-8');
      } else if (r === 'copiar') {
        if (navigator.clipboard) navigator.clipboard.writeText(relatorioTexto()).then(function () { EC.aviso('Texto copiado.'); }, function () { EC.aviso('Não foi possível copiar; use "Baixar texto".'); });
      }
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('imprimir-relatorio'); });
  }

  window.SIN = { mapa: function () { return mapa(); }, relatorioTexto: function () { return relatorioTexto(); } };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
