/* =========================================================
   Manual de aplicação: diagnóstico estrutural de uma indústria
   (Cap. 1 de Competitive Strategy). Tudo fica no navegador.
   Chave: ec_v1::diagnosticos = { atual, lista:[{id,nome,criado,atualizado,dados}] }
   ========================================================= */
(function () {
  'use strict';
  var EC = window.EC;

  /* ---------- determinantes de cada força (redação nossa; páginas do livro) ----------
     s =  1 → a condição AUMENTA a força (pior para a rentabilidade da indústria)
     s =  0 → efeito intermediário
     s = -1 → a condição REDUZ a força                                                  */
  var FORCAS = [
    { id: 'ent', nome: 'Ameaça de entrada', curto: 'Entrada', pag: 'pp. 7–17',
      ajuda: 'Avalie as barreiras que um entrante enfrentaria e a reação que ele pode esperar. Lembre: barreira ALTA significa ameaça BAIXA (verde).',
      dets: [
        ['escala', 'Economias de escala', 'Os custos unitários caem com o volume por período (produção, compras, P&D, marketing, rede de serviços, força de vendas, distribuição)?',
          [['Grandes: o entrante teria de entrar grande ou aceitar custo maior', -1], ['Moderadas', 0], ['Pequenas: dá para operar bem em escala pequena', 1]]],
        ['compart', 'Compartilhamento, custos conjuntos e integração', 'Os estabelecidos ganham por dividir operações, marca ou know-how com outros negócios, ou por estarem integrados verticalmente?',
          [['Sim: o entrante teria de chegar diversificado ou integrado', -1], ['Em parte', 0], ['Não faz diferença', 1]]],
        ['dif', 'Diferenciação do produto', 'Marca, reputação e lealdade dos clientes obrigam o entrante a gastar muito, e por muito tempo, para conquistar clientela?',
          [['Lealdade forte', -1], ['Moderada', 0], ['Fraca: clientes experimentam com facilidade', 1]]],
        ['capital', 'Necessidade de capital', 'Quanto é preciso investir para entrar (instalações, estoques, crédito a clientes, prejuízos iniciais), sobretudo em gastos arriscados e irrecuperáveis como propaganda e P&D?',
          [['Alta', -1], ['Média', 0], ['Baixa', 1]]],
        ['mudanca', 'Custos de mudança do comprador', 'Trocar de fornecedor custa caro para o cliente (retreinamento, equipamentos, testes, redesenho, laços pessoais)?',
          [['Altos', -1], ['Médios', 0], ['Baixos', 1]]],
        ['canais', 'Acesso aos canais de distribuição', 'Os canais lógicos para o produto já estão ocupados pelos estabelecidos?',
          [['Escassos ou ocupados', -1], ['Acessíveis com concessões (descontos, verbas, promoções)', 0], ['Abertos', 1]]],
        ['custo', 'Vantagens de custo independentes de escala', 'Tecnologia proprietária, acesso favorável a matérias-primas, melhores localizações, subsídios ou experiência acumulada que o entrante não consegue obter?',
          [['Fortes', -1], ['Algumas', 0], ['Nenhuma relevante', 1]]],
        ['gov', 'Política governamental', 'Licenças, autorizações, normas técnicas, ambientais ou sanitárias, prazos de aprovação.',
          [['Restringe bastante a entrada', -1], ['Exige algum esforço', 0], ['Entrada praticamente livre', 1]]],
        ['retal', 'Retaliação esperada', 'Histórico de reação forte, recursos para revidar (caixa, capacidade ociosa, poder sobre canais), ativos ilíquidos comprometidos com a indústria, crescimento lento.',
          [['Reação forte é provável', -1], ['Incerta', 0], ['Improvável', 1]]],
        ['atalho', 'Entrantes com atalhos', 'Há empresas de outros setores com recursos ou habilidades (canais, marcas, tecnologia) que as deixam superar as barreiras a custo menor que o normal?',
          [['Várias', 1], ['Poucas', 0], ['Nenhuma à vista', -1]]]
      ] },
    { id: 'riv', nome: 'Rivalidade entre os concorrentes', curto: 'Rivalidade', pag: 'pp. 17–23',
      ajuda: 'Avalie as condições estruturais que tornam a disputa entre os concorrentes atuais mais intensa (laranja) ou mais branda (verde).',
      dets: [
        ['numero', 'Número e equilíbrio dos concorrentes', 'Muitos concorrentes, ou poucos de tamanho e recursos parecidos, tendem a gerar instabilidade.',
          [['Muitos, ou poucos e equilibrados', 1], ['Situação intermediária', 0], ['Concentrada, com líder claro', -1]]],
        ['cresc', 'Crescimento da indústria', 'Com crescimento lento, crescer passa a significar tomar clientes dos outros.',
          [['Lento ou estagnado', 1], ['Moderado', 0], ['Rápido', -1]]],
        ['fixos', 'Custos fixos ou custo de estocar', 'Custos fixos altos em relação ao valor adicionado (não ao custo total), ou produto perecível ou caro de estocar.',
          [['Altos', 1], ['Médios', 0], ['Baixos', -1]]],
        ['difer', 'Diferenciação e custos de mudança', 'O produto é visto como commodity, e o cliente troca de fornecedor sem custo?',
          [['Commodity, troca fácil', 1], ['Alguma diferenciação', 0], ['Diferenciação forte ou clientes presos', -1]]],
        ['capac', 'Capacidade acrescida em grandes saltos', 'Escala mínima eficiente obriga a acrescentar capacidade em blocos grandes, desequilibrando oferta e demanda?',
          [['Sim', 1], ['Às vezes', 0], ['Não', -1]]],
        ['divers', 'Diversidade dos concorrentes', 'Origens, objetivos e estratégias diferentes: estrangeiros, donos-operadores que aceitam retorno menor, unidades de grupos com papéis distintos.',
          [['Alta', 1], ['Média', 0], ['Baixa', -1]]],
        ['apostas', 'Interesses estratégicos elevados', 'Há concorrentes que precisam vencer nesta indústria por razões maiores (estratégia do grupo, posição global) e aceitam sacrificar lucro?',
          [['Vários', 1], ['Alguns', 0], ['Nenhum', -1]]],
        ['saida', 'Barreiras de saída', 'Ativos especializados, custos fixos de saída, inter-relações com outros negócios, barreiras emocionais, restrições governamentais e sociais.',
          [['Altas', 1], ['Médias', 0], ['Baixas', -1]]]
      ] },
    { id: 'sub', nome: 'Ameaça de substitutos', curto: 'Substitutos', pag: 'pp. 23–24',
      ajuda: 'Procure produtos de outras indústrias que cumprem a mesma FUNÇÃO para o cliente. Eles impõem um teto ao preço.',
      dets: [
        ['existe', 'Produtos que cumprem a mesma função', 'Pense na função, não no produto: o que mais o cliente poderia usar para resolver a mesma necessidade?',
          [['Vários e próximos', 1], ['Alguns, mais distantes', 0], ['Nenhum relevante', -1]]],
        ['precodes', 'Preço-desempenho do substituto', 'Comparado ao produto da indústria, o substituto entrega uma relação preço-desempenho…',
          [['Igual ou melhor', 1], ['Pior, mas próxima', 0], ['Muito pior', -1]]],
        ['tend', 'Tendência do substituto', 'A relação preço-desempenho do substituto está melhorando com o tempo?',
          [['Melhorando rápido', 1], ['Devagar', 0], ['Estável ou piorando', -1]]],
        ['lucro', 'Indústria do substituto', 'O substituto vem de uma indústria muito lucrativa, que pode baixar preço ou melhorar desempenho se a concorrência lá apertar?',
          [['Sim', 1], ['Em parte', 0], ['Não', -1]]],
        ['troca', 'Custo de migrar para o substituto', 'Acréscimo da revisão de Porter (2008): quanto custa ao comprador passar a usar o substituto?',
          [['Baixo', 1], ['Médio', 0], ['Alto', -1]]]
      ] },
    { id: 'comp', nome: 'Poder dos compradores', curto: 'Compradores', pag: 'pp. 24–27', grupo: 'Grupo de compradores analisado',
      ajuda: 'Faça a análise para um grupo de compradores por vez (ex.: redes de varejo, consumidores finais, governo). Se houver grupos muito diferentes, crie uma cópia do diagnóstico para cada um ou anote as diferenças.',
      dets: [
        ['conc', 'Concentração e volume', 'O grupo é concentrado ou compra grande parte das vendas da indústria? Pesa mais quando a indústria tem custos fixos altos.',
          [['Sim', 1], ['Em parte', 0], ['Não: compradores pulverizados', -1]]],
        ['peso', 'Peso da compra nos custos do comprador', 'Quando a compra pesa muito, o comprador pesquisa preço e compra de forma seletiva.',
          [['Grande', 1], ['Médio', 0], ['Pequeno', -1]]],
        ['padrao', 'Produto padronizado', 'O comprador sabe que sempre encontra outro fornecedor equivalente?',
          [['Sim', 1], ['Em parte', 0], ['Não: produto diferenciado', -1]]],
        ['troca', 'Custos de mudança do comprador', 'Baixos custos de mudança para o comprador (ou custos de mudança para o vendedor) aumentam o poder do comprador.',
          [['Baixos', 1], ['Médios', 0], ['Altos', -1]]],
        ['lucro', 'Lucros do comprador', 'Compradores com lucro baixo têm mais incentivo para espremer o custo de compra.',
          [['Baixos', 1], ['Médios', 0], ['Altos', -1]]],
        ['integ', 'Ameaça de integração para trás', 'O comprador produz parte do que compra ou poderia produzir de forma crível?',
          [['Crível', 1], ['Possível', 0], ['Improvável', -1]]],
        ['qual', 'Importância para a qualidade do comprador', 'Se o produto da indústria afeta muito a qualidade do produto do comprador, ele é menos sensível a preço.',
          [['Pouca', 1], ['Média', 0], ['Crítica', -1]]],
        ['info', 'Informação do comprador', 'O comprador conhece a demanda, os preços praticados e até os custos do fornecedor?',
          [['Completa', 1], ['Parcial', 0], ['Pobre', -1]]],
        ['influ', 'Influência sobre a decisão do cliente final', 'Para varejistas, atacadistas e intermediários: eles influenciam o que o consumidor escolhe?',
          [['Alta', 1], ['Alguma', 0], ['Baixa', -1]]]
      ] },
    { id: 'forn', nome: 'Poder dos fornecedores', curto: 'Fornecedores', pag: 'pp. 27–28', grupo: 'Grupo de fornecedores analisado',
      ajuda: 'Analise um grupo de fornecedores por vez. Não esqueça da mão de obra: ela também é fornecedora.',
      dets: [
        ['conc', 'Concentração', 'O grupo é dominado por poucas empresas e é mais concentrado que a indústria a que vende?',
          [['Sim', 1], ['Parecida', 0], ['Não: muitos fornecedores', -1]]],
        ['subs', 'Substitutos para o insumo', 'O fornecedor precisa disputar a venda com produtos substitutos?',
          [['Não há substitutos', 1], ['Alguns', 0], ['Vários', -1]]],
        ['impind', 'Importância da indústria para o fornecedor', 'Se a indústria é um cliente entre muitos, o fornecedor tende a exercer mais poder.',
          [['Pequena', 1], ['Média', 0], ['Grande: o fornecedor depende da indústria', -1]]],
        ['impins', 'Importância do insumo', 'O insumo é decisivo para o processo ou para a qualidade do produto da indústria?',
          [['Crítico', 1], ['Médio', 0], ['Pequeno', -1]]],
        ['dif', 'Diferenciação ou custos de mudança do insumo', 'Trocar de fornecedor é difícil? (Se é o fornecedor quem tem custo para trocar de cliente, o efeito se inverte.)',
          [['Difícil', 1], ['Médio', 0], ['Fácil', -1]]],
        ['integ', 'Ameaça de integração para frente', 'O fornecedor poderia, de forma crível, passar a fazer o que a indústria faz?',
          [['Crível', 1], ['Possível', 0], ['Improvável', -1]]],
        ['trab', 'Mão de obra como fornecedora', 'Grau de organização (sindicatos, conselhos, categorias) e se a oferta de profissionais escassos pode crescer.',
          [['Muito organizada ou escassa', 1], ['Intermediária', 0], ['Abundante e pouco organizada', -1]]]
      ] }
  ];
  var FMAP = {}; FORCAS.forEach(function (f) { FMAP[f.id] = f; });

  var PASSOS = [
    { id: 'empresa', t: 'Empresa e indústria' },
    { id: 'atores', t: 'Atores' },
    { id: 'ent', t: 'Entrada' },
    { id: 'riv', t: 'Rivalidade' },
    { id: 'sub', t: 'Substitutos' },
    { id: 'comp', t: 'Compradores' },
    { id: 'forn', t: 'Fornecedores' },
    { id: 'gov', t: 'Governo e mudanças' },
    { id: 'sint', t: 'Síntese' },
    { id: 'pos', t: 'Posição da empresa' },
    { id: 'acao', t: 'Estratégia' },
    { id: 'rel', t: 'Relatório' }
  ];
  var NIVEL = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
  var TEND = { sobe: 'Tende a aumentar', estavel: 'Estável', desce: 'Tende a diminuir' };
  var POS = { forte: 'Bem defendida', neutra: 'Neutra', fraca: 'Exposta' };
  var POT = { alto: 'Alto', medio: 'Médio', baixo: 'Baixo' };

  /* ---------- armazenamento ---------- */
  var BD, raiz, passo = 0;
  function carregar() {
    BD = EC.ler('diagnosticos', null);
    if (!BD || !Array.isArray(BD.lista)) BD = { atual: null, lista: [] };
    if (!BD.lista.length) novo('Minha empresa', true);
    if (!atual()) BD.atual = BD.lista[0].id;
  }
  function gravar() { var d = atual(); if (d) d.atualizado = new Date().toISOString(); EC.gravar('diagnosticos', BD); }
  function atual() { for (var i = 0; i < BD.lista.length; i++) if (BD.lista[i].id === BD.atual) return BD.lista[i]; return null; }
  function dados() { var d = atual(); if (!d.dados) d.dados = {}; return d.dados; }
  function novoId() { return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function novo(nome, silencioso, base) {
    var d = { id: novoId(), nome: nome, criado: new Date().toISOString(), atualizado: new Date().toISOString(), dados: base || { empresa: nome } };
    BD.lista.push(d); BD.atual = d.id; passo = 0;
    if (!silencioso) gravar();
    return d;
  }
  function pegar(obj, caminho) {
    return caminho.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function por(obj, caminho, valor) {
    var ks = caminho.split('.'), o = obj;
    for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
    o[ks[ks.length - 1]] = valor;
  }

  /* ---------- cálculo da leitura sugerida ---------- */
  function leitura(fid) {
    var f = FMAP[fid], det = pegar(dados(), 'forcas.' + fid + '.det') || {}, soma = 0, n = 0, nsei = 0;
    f.dets.forEach(function (d) {
      var v = det[d[0]];
      if (v === 'x') nsei++;
      else if (v != null && v !== '') { soma += Number(v); n++; }
    });
    var media = n ? soma / n : null;
    var nivel = media == null ? null : (media >= 0.34 ? 'alta' : (media <= -0.34 ? 'baixa' : 'media'));
    return { media: media, nivel: nivel, n: n, nsei: nsei, total: f.dets.length };
  }
  function nivelFinal(fid) {
    var fin = pegar(dados(), 'forcas.' + fid + '.final');
    if (fin) return { nivel: fin, sugerido: false };
    var l = leitura(fid);
    return { nivel: l.nivel, sugerido: true };
  }

  /* ---------- componentes de formulário ---------- */
  function esc(s) { return EC.esc(s); }
  function texto(caminho, rotulo, dica, linhas, ph) {
    var v = pegar(dados(), caminho) || '';
    return '<div class="campo-g"><label for="c-' + caminho + '">' + rotulo + (dica ? '<small>' + dica + '</small>' : '') + '</label>' +
      (linhas === 1 ? '<input class="campo" id="c-' + caminho + '" data-k="' + caminho + '" value="' + esc(v) + '" placeholder="' + esc(ph || '') + '">'
        : '<textarea class="campo" id="c-' + caminho + '" data-k="' + caminho + '" rows="' + (linhas || 3) + '" placeholder="' + esc(ph || '') + '">' + esc(v) + '</textarea>') + '</div>';
  }
  function escolha(caminho, rotulo, opcoes) {
    var v = pegar(dados(), caminho);
    return '<div class="campo-g"><label>' + rotulo + '</label><div class="escolha" role="group">' + Object.keys(opcoes).map(function (k) {
      return '<button type="button" data-esc="' + caminho + '" data-v="' + k + '" class="' + (v === k ? 'on' : '') + '" aria-pressed="' + (v === k) + '">' + opcoes[k] + '</button>';
    }).join('') + '</div></div>';
  }

  /* ---------- passos ---------- */
  function htmlForca(fid) {
    var f = FMAP[fid], det = pegar(dados(), 'forcas.' + fid + '.det') || {}, notas = pegar(dados(), 'forcas.' + fid + '.notas') || {};
    var h = '<p class="ajuda">' + f.ajuda + ' <em>(Livro: ' + f.pag + '.)</em></p>';
    if (f.grupo) h += texto('forcas.' + fid + '.grupo', f.grupo, 'Ex.: "redes de supermercados da região", "consumidores do bairro", "produtores de resina".', 1);
    h += '<div class="leg-det"><span><i style="background:var(--laranja)"></i>aumenta a força</span><span><i style="background:var(--amarelo)"></i>efeito intermediário</span><span><i style="background:var(--verde)"></i>reduz a força</span><span><i style="background:var(--ardosia)"></i>não sei / não se aplica</span></div>';
    f.dets.forEach(function (d) {
      var v = det[d[0]];
      h += '<div class="det"><div class="det-t">' + esc(d[1]) + '<small>' + esc(d[2]) + '</small></div><div class="det-ops" role="group" aria-label="' + esc(d[1]) + '">' +
        d[3].map(function (op) {
          var on = v != null && String(v) === String(op[1]);
          return '<button type="button" data-det="' + fid + '" data-id="' + d[0] + '" data-s="' + op[1] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + esc(op[0]) + '</button>';
        }).join('') +
        '<button type="button" data-det="' + fid + '" data-id="' + d[0] + '" data-s="x" class="' + (v === 'x' ? 'on' : '') + '" aria-pressed="' + (v === 'x') + '">Não sei / n.a.</button></div>' +
        '<div class="det-nota"><input class="campo" data-k="forcas.' + fid + '.notas.' + d[0] + '" value="' + esc(notas[d[0]] || '') + '" placeholder="Evidência ou observação (opcional)"></div></div>';
    });
    h += '<div class="sugestao" data-sug="' + fid + '"></div>';
    h += escolha('forcas.' + fid + '.final', 'Sua avaliação final desta força', NIVEL);
    h += texto('forcas.' + fid + '.porque', 'Por quê? Quais causas pesam mais?', 'A leitura sugerida é só uma média dos itens. A sua avaliação deve pesar o que é decisivo nesta indústria.', 3);
    h += escolha('forcas.' + fid + '.tend', 'Nos próximos 3 a 5 anos, esta força…', TEND);
    return h;
  }
  function pintarSugestao() {
    var el = raiz.querySelector('[data-sug]'); if (!el) return;
    var fid = el.getAttribute('data-sug'), l = leitura(fid);
    if (l.media == null) { el.innerHTML = '<p>Responda aos itens acima para ver uma leitura sugerida da força.</p>'; return; }
    var pos = (l.media + 1) / 2 * 100;
    el.innerHTML = '<div><p><strong>Leitura sugerida: ' + NIVEL[l.nivel] + '</strong></p><p>' + l.n + ' de ' + l.total + ' itens avaliados' + (l.nsei ? ' · ' + l.nsei + ' sem resposta definida' : '') + '</p></div>' +
      '<div class="medidor" title="Da força fraca (verde) à forte (laranja)"><i style="left:' + pos + '%"></i></div>';
  }

  function htmlPasso(id) {
    var d = dados();
    switch (id) {
      case 'empresa':
        return '<p class="ajuda">Comece separando duas coisas que Porter distingue: a <strong>indústria</strong> (o grupo de empresas que fazem substitutos próximos) e o <strong>negócio</strong> da sua empresa (onde ela escolhe competir). Se a empresa tem unidades muito diferentes, faça um diagnóstico por unidade.</p>' +
          '<div class="campos-2">' + texto('empresa', 'Empresa (nome do diagnóstico)', '', 1, 'Ex.: Padaria Bom Grão') + texto('unidade', 'Unidade de negócio analisada', '', 1, 'Ex.: varejo de pães e lanches') + '</div>' +
          texto('industria', 'Qual é a indústria?', 'Descreva o produto ou serviço e os substitutos próximos que você considera "dentro" da indústria.', 2) +
          texto('funcao', 'Que função o produto cumpre para o cliente?', 'Pensar na função ajuda a enxergar substitutos de outras indústrias (Passo "Substitutos").', 2) +
          '<div class="campos-2">' + texto('geografia', 'Escopo geográfico', 'Bairro, cidade, região, país, global?', 1) + texto('horizonte', 'Horizonte da análise', 'Ex.: próximos 3 a 5 anos', 1) + '</div>' +
          texto('negocio', 'Onde a empresa escolhe competir dentro dessa indústria?', 'Segmentos, clientes, produtos e regiões em que a empresa atua ou quer atuar.', 2) +
          texto('fontes', 'Fontes de informação que você vai usar', 'Relatórios setoriais, associações, entrevistas com clientes e fornecedores, dados públicos, demonstrações financeiras de concorrentes.', 2);
      case 'atores':
        return '<p class="ajuda">Antes de avaliar as forças, liste quem está em cada uma delas. Um por linha. A "rivalidade ampliada" de Porter inclui todos esses atores, e não só os concorrentes diretos.</p>' +
          '<div class="campos-2">' + texto('atores.conc', 'Concorrentes atuais', 'Inclua estrangeiros e pequenos.', 4) + texto('atores.ent', 'Entrantes potenciais', 'Quem poderia entrar? Empresas de setores vizinhos, estrangeiras, clientes ou fornecedores que poderiam se integrar.', 4) + '</div>' +
          '<div class="campos-2">' + texto('atores.sub', 'Substitutos', 'Produtos de OUTRAS indústrias que cumprem a mesma função.', 4) + texto('atores.comp', 'Grupos de compradores', 'Separe os grupos com poder diferente (ex.: varejo grande × pequeno).', 4) + '</div>' +
          '<div class="campos-2">' + texto('atores.forn', 'Grupos de fornecedores', 'Inclua a mão de obra, se for relevante.', 4) + texto('atores.gov', 'Papéis do governo', 'Regulador, comprador, fornecedor, concessor de subsídios ou licenças.', 4) + '</div>';
      case 'ent': case 'riv': case 'sub': case 'comp': case 'forn':
        return htmlForca(id);
      case 'gov':
        return '<p class="ajuda">Porter recomenda analisar o governo <strong>por meio</strong> das cinco forças, e não como uma força à parte. Registre também as mudanças que podem alterar a estrutura e separe o que é passageiro.</p>' +
          FORCAS.map(function (f) { return texto('governo.' + f.id, 'Governo × ' + f.nome.toLowerCase(), '', 2); }).join('') +
          texto('mudancas', 'Mudanças estruturais à vista', 'Tecnologia, maturidade da indústria, novos entrantes, consolidação, regulação, comportamento dos compradores. Qual força cada uma afeta?', 4) +
          texto('conjuntura', 'Fatores conjunturais que NÃO devem distorcer a análise', 'Ciclo econômico, greves, faltas pontuais de insumos, picos de demanda: importam taticamente, mas não são estrutura.', 3);
      case 'sint':
        return '<p class="ajuda">Junte as cinco avaliações. As forças mais fortes <strong>governam</strong> a rentabilidade e devem receber a maior atenção na estratégia.</p>' +
          '<div class="sintese-graf" data-graf></div>' +
          '<div class="campo-g"><label>Quais forças governam esta indústria?<small>Marque uma ou duas.</small></label><div class="escolha">' +
          FORCAS.map(function (f) { var on = (d.governam || []).indexOf(f.id) >= 0; return '<button type="button" data-gov-f="' + f.id + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + f.nome + '</button>'; }).join('') + '</div></div>' +
          '<div class="campo-g"><label>Barreiras de entrada × barreiras de saída (Figura 1-2 do livro)</label><div data-quad></div></div>' +
          escolha('potencial', 'Potencial de lucro de longo prazo da indústria', POT) +
          texto('potencialPorque', 'Justifique', 'Compare com o "piso competitivo": a indústria consegue sustentar retornos acima do custo de capital?', 3);
      case 'pos':
        return '<p class="ajuda">Agora olhe para a empresa. Para Porter, as forças e fraquezas que importam são a postura da empresa diante das <strong>causas</strong> de cada força.</p>' +
          FORCAS.map(function (f) {
            var n = nivelFinal(f.id);
            return '<div class="cartao" style="margin-bottom:0.9rem"><h5>' + f.nome + (n.nivel ? ' <span class="f-nivel f-' + n.nivel + '">' + NIVEL[n.nivel] + (n.sugerido ? ' (sugerida)' : '') + '</span>' : '') + '</h5>' +
              escolha('posicao.' + f.id + '.tipo', 'Diante desta força, a empresa está…', POS) +
              texto('posicao.' + f.id + '.txt', 'Por quê?', '', 2) + '</div>';
          }).join('');
      case 'acao':
        return '<p class="ajuda">As três abordagens de Porter para construir uma posição defensável (pp. 29–31). Não precisam ser excludentes.</p>' +
          texto('acoes.posicionar', '1. Posicionar', 'Onde as forças são mais fracas para esta empresa? Que segmentos, compradores e produtos escolher, e quais evitar?', 4) +
          texto('acoes.influenciar', '2. Influenciar o equilíbrio das forças', 'Que movimentos poderiam alterar as causas das forças a seu favor (diferenciação, custos de mudança, escala, integração, canais)?', 4) +
          texto('acoes.mudanca', '3. Explorar a mudança', 'Que tendências vão mudar a estrutura, e como se posicionar antes dos rivais?', 4) +
          texto('acoes.diversif', 'Diversificação (se for o caso)', 'Há indústrias vizinhas atraentes em que a empresa superaria barreiras a custo menor por causa do que já tem?', 2) +
          texto('acoes.prox', 'Prioridades e próximos passos', 'O que fazer primeiro, que informação falta, quem precisa participar.', 3);
      case 'rel':
        return '<p class="ajuda">Confira o resumo. Você pode imprimir ou salvar em PDF, baixar o texto ou copiar para colar em outro documento.</p>' +
          '<div class="mod-fim-acoes" style="margin:0 0 1rem"><button type="button" class="btn btn-prim" data-acao-rel="imprimir">Imprimir / salvar PDF</button>' +
          '<button type="button" class="btn btn-sec" data-acao-rel="baixar">Baixar texto (.md)</button><button type="button" class="btn btn-sec" data-acao-rel="copiar">Copiar texto</button></div>' +
          '<div class="relatorio-area"><div class="relatorio">' + relatorioHTML() + '</div></div>';
    }
    return '';
  }

  function pintarSintese() {
    var g = raiz.querySelector('[data-graf]');
    if (g) {
      var larg = { baixa: 33, media: 66, alta: 100 }, cor = { baixa: 'var(--verde)', media: 'var(--amarelo)', alta: 'var(--laranja)' };
      g.innerHTML = FORCAS.map(function (f) {
        var n = nivelFinal(f.id);
        return '<div class="sg-linha"><span>' + f.nome + '</span><span class="trilho">' + (n.nivel ? '<span style="width:' + larg[n.nivel] + '%;background:' + cor[n.nivel] + '"></span>' : '') +
          '</span><b>' + (n.nivel ? NIVEL[n.nivel] + (n.sugerido ? '*' : '') : '—') + '</b></div>';
      }).join('') + '<p class="fonte-ref" style="margin-top:0.3rem !important">* leitura sugerida pelos itens; a avaliação final ainda não foi marcada no passo da força.</p>';
    }
    var q = raiz.querySelector('[data-quad]');
    if (q) q.innerHTML = quadrante();
  }
  function quadrante() {
    var ent = nivelFinal('ent').nivel, saidaV = pegar(dados(), 'forcas.riv.det.saida');
    if (!ent || saidaV == null || saidaV === 'x') return '<p class="vazio">Avalie a ameaça de entrada e o item "Barreiras de saída" (passo Rivalidade) para ver o quadrante.</p>';
    var entAlta = ent === 'baixa' ? 'altas' : (ent === 'alta' ? 'baixas' : 'médias');
    var saiAlta = Number(saidaV) === 1 ? 'altas' : (Number(saidaV) === -1 ? 'baixas' : 'médias');
    var txt = {
      'altas|baixas': 'Retornos altos e estáveis: a entrada é contida e quem fracassa sai. É o melhor caso.',
      'altas|altas': 'Retornos altos, porém arriscados: a entrada é contida, mas quem vai mal fica e briga.',
      'baixas|baixas': 'Retornos baixos e estáveis: entra-se e sai-se com facilidade.',
      'baixas|altas': 'Retornos baixos e arriscados: entra-se fácil nos bons momentos, mas ninguém sai quando piora. É o pior caso.'
    }[entAlta + '|' + saiAlta];
    return '<p>Barreiras de entrada <strong>' + entAlta + '</strong> (ameaça de entrada ' + NIVEL[ent].toLowerCase() + ') e barreiras de saída <strong>' + saiAlta + '</strong>. ' +
      (txt || 'Com uma das barreiras em nível médio, a leitura fica entre os quadrantes vizinhos da matriz.') + '</p>';
  }

  /* ---------- relatório ---------- */
  function linhas(t) { return String(t || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean); }
  function relatorioHTML() {
    var d = dados(), h = '';
    function bloco(tit, val) { return val ? '<p><strong>' + tit + ':</strong> ' + esc(val).replace(/\n/g, '<br>') + '</p>' : ''; }
    h += '<h5>' + esc(d.empresa || 'Diagnóstico') + (d.unidade ? ' · ' + esc(d.unidade) : '') + '</h5>';
    h += '<p class="fonte-ref">Diagnóstico estrutural com base no Cap. 1 de Competitive Strategy (Porter, 1980). Gerado em ' + new Date().toLocaleDateString('pt-BR') + '.</p>';
    h += bloco('Indústria', d.industria) + bloco('Função para o cliente', d.funcao) + bloco('Escopo geográfico', d.geografia) + bloco('Horizonte', d.horizonte) + bloco('Onde a empresa compete', d.negocio);
    var at = d.atores || {}, nomesAt = { conc: 'Concorrentes', ent: 'Entrantes potenciais', sub: 'Substitutos', comp: 'Compradores', forn: 'Fornecedores', gov: 'Governo' };
    var temAt = Object.keys(nomesAt).some(function (k) { return linhas(at[k]).length; });
    if (temAt) {
      h += '<h5>Atores</h5><table><tr><th>Grupo</th><th>Quem</th></tr>' + Object.keys(nomesAt).map(function (k) {
        var l = linhas(at[k]); return l.length ? '<tr><td>' + nomesAt[k] + '</td><td>' + l.map(esc).join('; ') + '</td></tr>' : '';
      }).join('') + '</table>';
    }
    h += '<h5>As cinco forças</h5><table><tr><th>Força</th><th>Avaliação</th><th>Tendência</th><th>Por quê</th></tr>' + FORCAS.map(function (f) {
      var n = nivelFinal(f.id), fd = pegar(d, 'forcas.' + f.id) || {};
      return '<tr><td>' + f.nome + (fd.grupo ? '<br><small>' + esc(fd.grupo) + '</small>' : '') + '</td><td>' + (n.nivel ? NIVEL[n.nivel] + (n.sugerido ? ' (sugerida)' : '') : '—') +
        '</td><td>' + (fd.tend ? TEND[fd.tend] : '—') + '</td><td>' + esc(fd.porque || '').replace(/\n/g, '<br>') + '</td></tr>';
    }).join('') + '</table>';
    FORCAS.forEach(function (f) {
      var fd = pegar(d, 'forcas.' + f.id) || {}, det = fd.det || {}, notas = fd.notas || {};
      var itens = f.dets.filter(function (x) { return det[x[0]] != null; });
      if (!itens.length) return;
      h += '<p><strong>' + f.nome + ', item a item:</strong></p><ul>' + itens.map(function (x) {
        var v = det[x[0]], rot = v === 'x' ? 'não sei / n.a.' : (x[3].filter(function (o) { return String(o[1]) === String(v); })[0] || [''])[0];
        return '<li>' + esc(x[1]) + ': ' + esc(rot) + (notas[x[0]] ? ' (' + esc(notas[x[0]]) + ')' : '') + '</li>';
      }).join('') + '</ul>';
    });
    var gov = d.governo || {};
    if (FORCAS.some(function (f) { return gov[f.id]; }) || d.mudancas || d.conjuntura) {
      h += '<h5>Governo e mudanças</h5>' + FORCAS.map(function (f) { return bloco('Governo × ' + f.nome.toLowerCase(), gov[f.id]); }).join('') +
        bloco('Mudanças estruturais à vista', d.mudancas) + bloco('Fatores conjunturais (fora da análise estrutural)', d.conjuntura);
    }
    h += '<h5>Síntese</h5>';
    var gvn = (d.governam || []).map(function (id) { return FMAP[id] ? FMAP[id].nome : id; });
    h += bloco('Forças que governam', gvn.join(', ')) + '<p>' + quadrante().replace(/<\/?p[^>]*>/g, '') + '</p>' +
      bloco('Potencial de lucro de longo prazo', d.potencial ? POT[d.potencial] : '') + bloco('Justificativa', d.potencialPorque);
    var pos = d.posicao || {};
    if (FORCAS.some(function (f) { return pos[f.id]; })) {
      h += '<h5>Posição da empresa</h5><table><tr><th>Força</th><th>Postura</th><th>Por quê</th></tr>' + FORCAS.map(function (f) {
        var p = pos[f.id] || {}; return '<tr><td>' + f.nome + '</td><td>' + (p.tipo ? POS[p.tipo] : '—') + '</td><td>' + esc(p.txt || '').replace(/\n/g, '<br>') + '</td></tr>';
      }).join('') + '</table>';
    }
    var ac = d.acoes || {};
    if (ac.posicionar || ac.influenciar || ac.mudanca || ac.diversif || ac.prox) {
      h += '<h5>Estratégia</h5>' + bloco('Posicionar', ac.posicionar) + bloco('Influenciar o equilíbrio', ac.influenciar) + bloco('Explorar a mudança', ac.mudanca) +
        bloco('Diversificação', ac.diversif) + bloco('Prioridades e próximos passos', ac.prox);
    }
    return h;
  }
  function relatorioTexto() {
    var div = document.createElement('div'); div.innerHTML = relatorioHTML();
    var out = [];
    Array.prototype.forEach.call(div.childNodes, function (n) {
      if (n.nodeType !== 1) return;
      var tag = n.tagName;
      if (tag === 'H5') out.push('\n## ' + n.textContent.trim() + '\n');
      else if (tag === 'TABLE') {
        var rows = Array.prototype.map.call(n.rows, function (r) { return '| ' + Array.prototype.map.call(r.cells, function (c) { return c.innerText.replace(/\s*\n\s*/g, ' / ').replace(/\|/g, '/').trim(); }).join(' | ') + ' |'; });
        if (rows.length) rows.splice(1, 0, '|' + Array(n.rows[0].cells.length + 1).join(' --- |'));
        out.push(rows.join('\n') + '\n');
      } else if (tag === 'UL') out.push(Array.prototype.map.call(n.children, function (li) { return '- ' + li.textContent.trim(); }).join('\n') + '\n');
      else out.push(n.innerText.trim() + '\n');
    });
    return '# Diagnóstico estrutural\n' + out.join('\n').replace(/\n{3,}/g, '\n\n');
  }

  /* ---------- exemplo preenchido (caso ilustrativo da padaria, igual ao módulo de casos) ---------- */
  function exemplo() {
    return {
      empresa: 'Padaria Bom Grão (exemplo)', unidade: 'Padaria de bairro: pães, confeitaria e café',
      industria: 'Padarias e confeitarias que atendem o bairro, incluindo as seções de padaria dos supermercados próximos (substitutos muito próximos, tratados aqui como concorrentes).',
      funcao: 'Pão fresco e lanches do dia a dia, perto de casa; café da manhã e pequenas encomendas.',
      geografia: 'Raio de cerca de 1,5 km', horizonte: 'Próximos 3 anos',
      negocio: 'Moradores do bairro que valorizam pão quente nos horários de pico e encomendas de bolos e salgados.',
      fontes: 'Observação dos concorrentes, conversa com fornecedores de farinha, associação do setor, prefeitura (alvarás).',
      atores: {
        conc: 'Duas padarias independentes no bairro\nSeção de padaria do supermercado da avenida\nCafeteria de rede no centro comercial',
        ent: 'Franquias de padaria e de pão de queijo\nMercadinhos que instalam forno de pão congelado\nConfeiteiras caseiras que vendem por aplicativo',
        sub: 'Pão industrializado de forma\nPão congelado para assar em casa\nCafé em cápsula e café da manhã em casa\nApps de entrega de lanches',
        comp: 'Moradores do bairro (compras pequenas e diárias)\nEmpresas próximas (encomendas de coffee break)',
        forn: 'Moinhos e distribuidores de farinha\nDistribuidores de laticínios e frios\nConfeiteiros e padeiros qualificados (mão de obra)\nApps de entrega (como canal)',
        gov: 'Vigilância sanitária e alvarás\nRegras trabalhistas para jornada noturna\nTributação do Simples Nacional'
      },
      forcas: {
        ent: { det: { escala: 1, compart: 0, dif: 0, capital: 1, mudanca: 1, canais: 1, custo: -1, gov: 0, retal: 0, atalho: 1 },
          notas: { custo: 'Bom ponto de esquina com estacionamento', atalho: 'Franquias e mercadinhos com pão congelado' },
          final: 'alta', porque: 'Abrir uma padaria pequena exige pouco capital e os clientes trocam fácil. O ponto é a principal proteção.', tend: 'sobe' },
        riv: { det: { numero: 1, cresc: 1, fixos: 1, difer: 1, capac: -1, divers: 1, apostas: -1, saida: 0 },
          notas: { fixos: 'Pão é perecível: o que sobra no fim do dia vira perda', difer: 'No pão francês o cliente compara preço e troca de padaria sem custo', divers: 'Donos-operadores aceitam margens baixas' },
          final: 'alta', porque: 'Mercado do bairro cresce pouco, o produto é perecível e há concorrentes que aceitam retorno baixo.', tend: 'estavel' },
        sub: { det: { existe: 1, precodes: 0, tend: 1, lucro: 0, troca: 1 },
          final: 'media', porque: 'Há muitos substitutos (pão de forma, congelados), mas o pão quente nos horários de pico ainda é difícil de imitar.', tend: 'sobe' },
        comp: { grupo: 'Moradores do bairro', det: { conc: -1, peso: -1, padrao: 0, troca: 1, lucro: 0, integ: 0, qual: 0, info: 0, influ: -1 },
          final: 'media', porque: 'Cada cliente compra pouco e não é concentrado, mas troca de padaria com facilidade e compara preços do pão francês.', tend: 'estavel' },
        forn: { grupo: 'Farinha e mão de obra qualificada', det: { conc: 0, subs: -1, impind: 1, impins: 1, dif: -1, integ: -1, trab: 1 },
          notas: { trab: 'Bons padeiros e confeiteiros são escassos' },
          final: 'media', porque: 'A farinha é comprada de vários distribuidores; o gargalo é a mão de obra qualificada.', tend: 'sobe' }
      },
      governo: {
        ent: 'Alvará e vigilância sanitária exigem algum esforço, mas não impedem a entrada.',
        riv: 'O Simples Nacional reduz a carga dos pequenos e mantém muitos concorrentes viáveis.',
        forn: 'Regras de jornada noturna encarecem a produção de madrugada.'
      },
      mudancas: 'Pão congelado de boa qualidade facilita a entrada de mercadinhos (entrada e substitutos).\nApps de entrega ampliam a área de concorrência (rivalidade) e cobram comissões (canal com poder).',
      conjuntura: 'Alta pontual do trigo por causa de uma safra ruim; obras na rua por alguns meses.',
      governam: ['ent', 'riv'], potencial: 'baixo',
      potencialPorque: 'Entrada fácil e rivalidade alta puxam o retorno para perto do piso; quem ganha mais é quem tem ponto e diferenciação local.',
      posicao: {
        ent: { tipo: 'forte', txt: 'Ponto de esquina com estacionamento, difícil de replicar no bairro.' },
        riv: { tipo: 'neutra', txt: 'Encomendas de confeitaria diferenciam, mas o pão francês é igual ao dos outros.' },
        sub: { tipo: 'neutra', txt: 'Fornadas nos horários de pico protegem contra o pão de forma.' },
        comp: { tipo: 'neutra', txt: 'Base de clientes fiéis no café da manhã.' },
        forn: { tipo: 'fraca', txt: 'Depende de um confeiteiro-chave.' }
      },
      acoes: {
        posicionar: 'Concentrar esforço nas encomendas de confeitaria e no café da manhã, onde a rivalidade é menor que no pão francês.',
        influenciar: 'Programa de encomendas recorrentes para empresas próximas (eleva custos de mudança); receitas próprias que dão identidade.',
        mudanca: 'Antes que mercadinhos tomem o pão do fim da tarde, oferecer fornada das 17h e retirada rápida.',
        diversif: '', prox: 'Formar um segundo confeiteiro; medir a margem por linha de produto.'
      }
    };
  }

  /* ---------- desenho ---------- */
  function feitoPasso(id) {
    var d = dados();
    if (FMAP[id]) return !!pegar(d, 'forcas.' + id + '.final') || leitura(id).n >= Math.ceil(FMAP[id].dets.length / 2);
    if (id === 'empresa') return !!(d.industria || d.funcao);
    if (id === 'atores') return !!(d.atores && Object.keys(d.atores).some(function (k) { return d.atores[k]; }));
    if (id === 'gov') return !!(d.mudancas || (d.governo && Object.keys(d.governo).some(function (k) { return d.governo[k]; })));
    if (id === 'sint') return !!d.potencial;
    if (id === 'pos') return !!(d.posicao && Object.keys(d.posicao).length);
    if (id === 'acao') return !!(d.acoes && (d.acoes.posicionar || d.acoes.influenciar || d.acoes.mudanca));
    return false;
  }
  function desenharBarra() {
    var sel = raiz.querySelector('[data-diag-sel]');
    sel.innerHTML = BD.lista.map(function (x) { return '<option value="' + x.id + '"' + (x.id === BD.atual ? ' selected' : '') + '>' + esc(x.nome || 'Sem nome') + '</option>'; }).join('');
  }
  function desenharPassos() {
    raiz.querySelector('[data-passos]').innerHTML = PASSOS.map(function (p, i) {
      return '<button type="button" data-ir="' + i + '" class="' + (i === passo ? 'on ' : '') + (feitoPasso(p.id) ? 'feito' : '') + '"' + (i === passo ? ' aria-current="step"' : '') + '><i>' + (i + 1) + '</i>' + p.t + '</button>';
    }).join('');
  }
  function desenhar() {
    desenharBarra(); desenharPassos();
    var p = PASSOS[passo], f = FMAP[p.id];
    var cont = raiz.querySelector('[data-passo]');
    cont.innerHTML = '<div class="dp-cab"><small>Passo ' + (passo + 1) + ' de ' + PASSOS.length + '</small><h4>' + (f ? f.nome : p.t) + '</h4></div>' +
      '<div class="dp-corpo">' + htmlPasso(p.id) + '</div>' +
      '<div class="dp-rodape"><button type="button" class="btn btn-sec" data-ir="' + (passo - 1) + '"' + (passo === 0 ? ' disabled style="visibility:hidden"' : '') + '>◂ ' + (passo > 0 ? PASSOS[passo - 1].t : '') + '</button>' +
      (passo < PASSOS.length - 1 ? '<button type="button" class="btn btn-prim" data-ir="' + (passo + 1) + '">' + PASSOS[passo + 1].t + ' ▸</button>' : '') + '</div>';
    pintarSugestao(); pintarSintese();
  }

  /* ---------- eventos ---------- */
  function iniciar() {
    raiz = document.getElementById('diag');
    if (!raiz) return;
    carregar();
    raiz.innerHTML =
      '<div class="diag-barra"><label for="diag-sel">Diagnóstico</label><select class="campo" id="diag-sel" data-diag-sel style="width:auto;flex:1;min-width:180px"></select>' +
      '<button type="button" class="btn btn-sec" data-diag="novo">+ Novo</button><button type="button" class="btn btn-sec" data-diag="duplicar">Duplicar</button>' +
      '<button type="button" class="btn btn-sec" data-diag="exemplo">Carregar exemplo</button><button type="button" class="btn btn-sec" data-diag="excluir" style="color:var(--laranja-ink)">Excluir</button></div>' +
      '<nav class="diag-passos" data-passos aria-label="Passos do diagnóstico"></nav><div class="diag-passo" data-passo></div>';
    desenhar();

    var tmr;
    raiz.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k'); if (!k) return;
      var d = dados(); por(d, k, e.target.value);
      if (k === 'empresa') { atual().nome = e.target.value || 'Sem nome'; desenharBarra(); }
      clearTimeout(tmr); tmr = setTimeout(function () { gravar(); desenharPassos(); }, 350);
    });
    raiz.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-diag-sel')) { BD.atual = e.target.value; passo = 0; gravar(); desenhar(); }
    });
    raiz.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !raiz.contains(b)) return;
      var d = dados();
      if (b.hasAttribute('data-ir')) { var n = parseInt(b.getAttribute('data-ir'), 10); if (n >= 0 && n < PASSOS.length) { passo = n; desenhar(); raiz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); } return; }
      if (b.hasAttribute('data-det')) {
        var fid = b.getAttribute('data-det'), id = b.getAttribute('data-id'), s = b.getAttribute('data-s');
        var cam = 'forcas.' + fid + '.det.' + id, atualV = pegar(d, cam);
        var novoV = s === 'x' ? 'x' : Number(s);
        por(d, cam, String(atualV) === String(novoV) ? null : novoV);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x === b && pegar(d, cam) != null; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); pintarSugestao(); desenharPassos(); return;
      }
      if (b.hasAttribute('data-esc')) {
        var c = b.getAttribute('data-esc'), v = b.getAttribute('data-v');
        por(d, c, pegar(d, c) === v ? null : v);
        b.parentNode.querySelectorAll('button').forEach(function (x) { var on = x.getAttribute('data-v') === pegar(d, c); x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
        gravar(); desenharPassos(); pintarSintese(); return;
      }
      if (b.hasAttribute('data-gov-f')) {
        var g = d.governam = d.governam || [], f2 = b.getAttribute('data-gov-f'), ix = g.indexOf(f2);
        if (ix >= 0) g.splice(ix, 1); else g.push(f2);
        b.classList.toggle('on', ix < 0); b.setAttribute('aria-pressed', String(ix < 0)); gravar(); return;
      }
      var acao = b.getAttribute('data-diag');
      if (acao === 'novo') { var nome = prompt('Nome da empresa para o novo diagnóstico:', ''); if (nome == null) return; novo(nome.trim() || 'Nova empresa'); desenhar(); EC.aviso('Novo diagnóstico criado.'); }
      else if (acao === 'duplicar') { var cp = JSON.parse(JSON.stringify(d)); cp.empresa = (cp.empresa || 'Diagnóstico') + ' (cópia)'; novo(cp.empresa, false, cp); desenhar(); EC.aviso('Cópia criada.'); }
      else if (acao === 'exemplo') { novo('Padaria Bom Grão (exemplo)', false, exemplo()); desenhar(); EC.aviso('Exemplo carregado como um diagnóstico novo.'); }
      else if (acao === 'excluir') {
        if (!confirm('Excluir o diagnóstico "' + (atual().nome || '') + '"? Esta ação não pode ser desfeita.')) return;
        BD.lista = BD.lista.filter(function (x) { return x.id !== BD.atual; });
        if (!BD.lista.length) novo('Minha empresa', true);
        BD.atual = BD.lista[0].id; passo = 0; gravar(); desenhar();
      }
      var r = b.getAttribute('data-acao-rel');
      if (r === 'imprimir') {
        document.body.classList.add('imprimir-relatorio'); window.print();
        setTimeout(function () { document.body.classList.remove('imprimir-relatorio'); }, 500);
      } else if (r === 'baixar') {
        EC.baixar('diagnostico-' + (d.empresa || 'empresa').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md', relatorioTexto(), 'text/markdown;charset=utf-8');
      } else if (r === 'copiar') {
        var t = relatorioTexto();
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { EC.aviso('Texto copiado.'); }, function () { EC.aviso('Não foi possível copiar; use "Baixar texto".'); });
      }
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('imprimir-relatorio'); });
  }

  window.DIAG = { forcas: FORCAS, leitura: function (f) { return leitura(f); }, relatorioTexto: function () { return relatorioTexto(); } };
  document.addEventListener('DOMContentLoaded', iniciar);
})();
