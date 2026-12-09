/* =========================================================
   Estratégia Competitiva — guia de leitura
   Núcleo: armazenamento local, navegação por módulos, atividades
   Tudo fica no navegador (localStorage, prefixo "ec_v1::").
   ========================================================= */
(function () {
  'use strict';

  var PREF = 'ec_v1::';
  var EC = window.EC = window.EC || {};

  /* ---------- utilidades ---------- */
  EC.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  EC.ler = function (chave, padrao) {
    try { var v = localStorage.getItem(PREF + chave); return v ? JSON.parse(v) : padrao; }
    catch (e) { return padrao; }
  };
  EC.gravar = function (chave, valor) {
    try { localStorage.setItem(PREF + chave, JSON.stringify(valor)); return true; }
    catch (e) { EC.aviso('Não foi possível salvar no navegador (armazenamento cheio ou bloqueado).'); return false; }
  };
  var avisoTimer;
  EC.aviso = function (msg) {
    var el = document.getElementById('aviso');
    if (!el) { el = document.createElement('div'); el.id = 'aviso'; el.className = 'aviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('vis');
    clearTimeout(avisoTimer); avisoTimer = setTimeout(function () { el.classList.remove('vis'); }, 2800);
  };
  EC.baixar = function (nome, conteudo, tipo) {
    var blob = new Blob([conteudo], { type: tipo || 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  EC.hoje = function () {
    var d = new Date(); function z(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  };
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  EC.$ = $; EC.$$ = $$;

  /* ---------- exportar / importar / apagar ---------- */
  EC.exportarTudo = function () {
    var dados = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(PREF) === 0) dados[k.slice(PREF.length)] = JSON.parse(localStorage.getItem(k));
    }
    EC.baixar('estrategia-competitiva-backup-' + EC.hoje() + '.json',
      JSON.stringify({ app: 'estrategia-competitiva', versao: 1, exportado: new Date().toISOString(), dados: dados }, null, 2));
    EC.aviso('Cópia de segurança baixada.');
  };
  EC.importarTudo = function (arquivo) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var obj = JSON.parse(r.result);
        if (!obj || obj.app !== 'estrategia-competitiva' || !obj.dados) throw new Error('formato');
        if (!confirm('Importar este arquivo vai substituir as respostas e diagnósticos guardados neste navegador. Continuar?')) return;
        Object.keys(obj.dados).forEach(function (k) { localStorage.setItem(PREF + k, JSON.stringify(obj.dados[k])); });
        EC.aviso('Dados importados. Recarregando…');
        setTimeout(function () { location.reload(); }, 700);
      } catch (e) { alert('Este arquivo não parece ser uma cópia de segurança deste guia.'); }
    };
    r.readAsText(arquivo);
  };
  EC.apagarTudo = function () {
    if (!confirm('Apagar todas as respostas, anotações e diagnósticos guardados neste navegador? Esta ação não pode ser desfeita. (Dica: exporte uma cópia antes.)')) return;
    var ks = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREF) === 0) ks.push(k); }
    ks.forEach(function (k) { localStorage.removeItem(k); });
    location.reload();
  };

  function montarMenuDados() {
    var bt = $('#bt-dados'), lista = $('#menu-dados-lista');
    if (!bt || !lista) return;
    bt.addEventListener('click', function (e) { e.stopPropagation(); lista.hidden = !lista.hidden; bt.setAttribute('aria-expanded', String(!lista.hidden)); });
    document.addEventListener('click', function (e) { if (!lista.hidden && !lista.contains(e.target)) { lista.hidden = true; bt.setAttribute('aria-expanded', 'false'); } });
    var exp = $('[data-acao="exportar"]', lista), imp = $('#importar-arquivo'), apg = $('[data-acao="apagar"]', lista);
    if (exp) exp.addEventListener('click', EC.exportarTudo);
    if (imp) imp.addEventListener('change', function () { if (imp.files[0]) EC.importarTudo(imp.files[0]); imp.value = ''; });
    if (apg) apg.addEventListener('click', EC.apagarTudo);
  }

  /* =========================================================
     Página de capítulo
     ========================================================= */
  var CAP, estado, modulos = [];

  function salvar() { EC.gravar(CAP, estado); }

  function iniciarCapitulo() {
    CAP = document.body.getAttribute('data-cap');
    if (!CAP) return;
    estado = EC.ler(CAP, {});
    ['quiz', 'classif', 'mapa', 'mapaNota', 'notas', 'feitos', 'refl', 'vistos'].forEach(function (k) { if (!estado[k] || typeof estado[k] !== 'object') estado[k] = {}; });

    modulos = $$('section.modulo');
    montarLateral();
    montarCartoes();
    modulos.forEach(montarFimEModNav);
    iniciarQuizzes();
    iniciarClassificadores();
    iniciarMapa();
    iniciarReflexoes();
    iniciarForcas();
    iniciarMatriz();
    iniciarWidgets();
    iniciarDicas();
    iniciarFiltros();
    iniciarGlossario();
    atualizarProgresso();

    var btMods = $('#bt-mods');
    if (btMods) btMods.addEventListener('click', function (e) { e.stopPropagation(); document.body.classList.toggle('mods-abertos'); });
    document.addEventListener('click', function (e) {
      if (document.body.classList.contains('mods-abertos') && !e.target.closest('.lateral')) document.body.classList.remove('mods-abertos');
    });
    window.addEventListener('hashchange', rotear);
    rotear();
  }

  function infoMod(sec) {
    return {
      id: sec.id, n: sec.getAttribute('data-n') || '', titulo: sec.getAttribute('data-titulo') || '',
      tipo: sec.getAttribute('data-tipo') || '', desc: sec.getAttribute('data-desc') || '',
      pag: sec.getAttribute('data-paginas') || '', grupo: sec.getAttribute('data-grupo') || '',
      destaque: sec.hasAttribute('data-destaque')
    };
  }

  function montarLateral() {
    var nav = $('#nav-mods'); if (!nav) return;
    var html = '<a class="nav-indice" href="#indice">◂ Índice do capítulo</a>', grupo = null;
    modulos.forEach(function (sec) {
      var m = infoMod(sec);
      if (m.grupo && m.grupo !== grupo) { grupo = m.grupo; html += '<div class="nav-grupo">' + EC.esc(grupo) + '</div>'; }
      html += '<a class="nav-mod" data-mod="' + m.id + '" href="#' + m.id + '"><span class="nm-n">' + EC.esc(m.n) + '</span><span>' +
        EC.esc(m.titulo) + '</span><span class="nm-p">' + EC.esc(m.pag) + '</span></a>';
    });
    nav.innerHTML = html;
  }

  function contarAtividades(sec) {
    var q = $$('.quiz', sec), feitas = 0;
    q.forEach(function (el) { if (estado.quiz[el.getAttribute('data-id')] != null) feitas++; });
    var total = q.length;
    $$('.classif', sec).forEach(function (c) {
      var id = c.getAttribute('data-id'), itens = $$('.cl-item', c), r = estado.classif[id] || {};
      total += itens.length; itens.forEach(function (it, i) { if (r[i] != null) feitas++; });
    });
    return { feitas: feitas, total: total };
  }

  function montarCartoes() {
    var ul = $('#indice-cards'); if (!ul) return;
    ul.innerHTML = modulos.map(function (sec) {
      var m = infoMod(sec);
      return '<li><a class="mod-card' + (m.destaque ? ' destaque' : '') + '" href="#' + m.id + '" data-card="' + m.id + '">' +
        '<span class="mc-topo"><span class="mc-n">' + EC.esc(m.n) + '</span><span class="mc-tipo">' + EC.esc(m.tipo) + '</span></span>' +
        '<span class="mc-titulo">' + EC.esc(m.titulo) + '</span><span class="mc-desc">' + EC.esc(m.desc) + '</span>' +
        '<span class="mc-pe"><span>' + EC.esc(m.pag ? 'Livro: ' + m.pag : '') + '</span><span class="mc-estado"></span></span></a></li>';
    }).join('');
  }

  function montarFimEModNav(sec, i) {
    var m = infoMod(sec);
    if (!sec.hasAttribute('data-sem-notas')) {
      var fim = document.createElement('div');
      fim.className = 'mod-fim';
      fim.innerHTML = '<h4>Minhas anotações sobre este módulo</h4>' +
        '<textarea class="campo" data-nota-mod="' + m.id + '" placeholder="Dúvidas, ideias, ligações com a sua empresa ou com outros capítulos…"></textarea>' +
        '<div class="mod-fim-acoes"><button type="button" class="btn btn-sec" data-concluir="' + m.id + '"></button><span class="salvo" aria-live="polite">Salvo no navegador</span></div>';
      sec.appendChild(fim);
      var ta = $('textarea', fim), salvo = $('.salvo', fim), t;
      ta.value = estado.notas[m.id] || '';
      ta.addEventListener('input', function () {
        estado.notas[m.id] = ta.value; clearTimeout(t);
        t = setTimeout(function () { salvar(); salvo.classList.add('vis'); setTimeout(function () { salvo.classList.remove('vis'); }, 1400); }, 400);
      });
      var bc = $('[data-concluir]', fim);
      bc.addEventListener('click', function () {
        estado.feitos[m.id] = !estado.feitos[m.id]; salvar(); atualizarProgresso();
        if (estado.feitos[m.id]) EC.aviso('Módulo marcado como concluído.');
      });
    }
    var ant = modulos[i - 1], prox = modulos[i + 1];
    var nav = document.createElement('nav');
    nav.className = 'mod-nav'; nav.setAttribute('aria-label', 'Navegação entre módulos');
    nav.innerHTML =
      (ant ? '<a class="mn-ant" href="#' + ant.id + '"><small>◂ Anterior</small><b>' + EC.esc(infoMod(ant).titulo) + '</b></a>' : '<span class="mn-vazio"></span>') +
      '<a class="mn-ind" href="#indice">Índice</a>' +
      (prox ? '<a class="mn-prox" href="#' + prox.id + '"><small>Próximo ▸</small><b>' + EC.esc(infoMod(prox).titulo) + '</b></a>' : '<span class="mn-vazio"></span>');
    sec.appendChild(nav);
  }

  function atualizarProgresso() {
    var feitos = 0;
    modulos.forEach(function (sec) {
      var id = sec.id, ok = !!estado.feitos[id];
      if (ok) feitos++;
      var a = $('.nav-mod[data-mod="' + id + '"]'); if (a) a.classList.toggle('feito', ok);
      var card = $('[data-card="' + id + '"] .mc-estado');
      if (card) {
        var c = contarAtividades(sec), partes = [];
        if (c.total) partes.push(c.feitas + '/' + c.total + ' atividades');
        if (ok) partes.push('<span class="mc-ok">✓ concluído</span>');
        card.innerHTML = partes.join(' · ');
      }
      var bc = $('[data-concluir="' + id + '"]');
      if (bc) { bc.textContent = ok ? '✓ Módulo concluído (desmarcar)' : 'Marcar módulo como concluído'; bc.className = 'btn ' + (ok ? 'btn-ok' : 'btn-sec'); }
    });
    var pct = modulos.length ? Math.round(100 * feitos / modulos.length) : 0;
    $$('[data-prog-barra]').forEach(function (b) { b.style.width = pct + '%'; });
    $$('[data-prog-txt]').forEach(function (t) { t.textContent = feitos + ' de ' + modulos.length + ' módulos'; });
    $$('[data-prog-num]').forEach(function (t) { t.textContent = pct + '%'; });
  }
  EC.atualizarProgresso = function () { if (CAP) atualizarProgresso(); };

  /* ---------- roteamento por hash ---------- */
  function mostrar(idMod) {
    var indice = $('#indice');
    var alvo = idMod ? document.getElementById(idMod) : null;
    if (alvo && !alvo.classList.contains('modulo')) alvo = null;
    if (indice) indice.hidden = !!alvo;
    modulos.forEach(function (s) { s.hidden = s !== alvo; });
    $$('.nav-mod').forEach(function (a) { a.classList.toggle('ativo', !!alvo && a.getAttribute('data-mod') === alvo.id); });
    var ni = $('.nav-indice'); if (ni) ni.classList.toggle('ativo', !alvo);
    document.body.classList.remove('mods-abertos');
    if (alvo) { estado.vistos[alvo.id] = true; salvar(); }
    var cap = $('#topo-cap-mod');
    if (cap) cap.textContent = alvo ? ' · ' + infoMod(alvo).titulo : '';
    window.dispatchEvent(new CustomEvent('ec:modulo', { detail: { id: alvo ? alvo.id : null } }));
    return alvo;
  }
  function rotear() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (!h || h === 'indice') { mostrar(null); window.scrollTo(0, 0); return; }
    var el = document.getElementById(h);
    if (!el) { mostrar(null); window.scrollTo(0, 0); return; }
    var mod = el.classList.contains('modulo') ? el : el.closest('section.modulo');
    mostrar(mod ? mod.id : null);
    if (el === mod || !mod) { window.scrollTo(0, 0); }
    else {
      var d = el.closest('details'); if (d) d.open = true;
      setTimeout(function () { window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - 76); }, 30);
    }
  }
  EC.abrir = function (id) { if (location.hash === '#' + id) rotear(); else location.hash = id; };

  /* ---------- questionários ---------- */
  function iniciarQuizzes() {
    $$('.quiz').forEach(function (q) {
      var id = q.getAttribute('data-id'), lis = $$('.q-ops > li', q);
      lis.forEach(function (li, i) {
        var bt = $('button', li);
        bt.insertAdjacentHTML('afterbegin', '<span class="l">' + 'ABCDEFG'.charAt(i) + '</span>');
        var txt = document.createElement('span');
        while (bt.childNodes.length > 1) txt.appendChild(bt.childNodes[1]);
        bt.appendChild(txt);
        bt.addEventListener('click', function () {
          if (estado.quiz[id] != null) return;
          estado.quiz[id] = i; salvar(); pintar(); atualizarProgresso();
        });
      });
      var ref = document.createElement('button');
      ref.type = 'button'; ref.className = 'q-refazer'; ref.textContent = 'Responder de novo'; ref.hidden = true;
      ref.addEventListener('click', function () { delete estado.quiz[id]; salvar(); pintar(); atualizarProgresso(); });
      q.appendChild(ref);
      function pintar() {
        var esc = estado.quiz[id];
        lis.forEach(function (li, i) {
          var ok = li.hasAttribute('data-ok');
          li.classList.remove('certa', 'errada', 'mostrar');
          if (esc == null) return;
          if (i === esc) li.classList.add(ok ? 'certa' : 'errada', 'mostrar');
          else if (ok) li.classList.add('certa', 'mostrar');
        });
        ref.hidden = esc == null;
      }
      pintar();
    });
  }

  /* ---------- classificadores ---------- */
  function iniciarClassificadores() {
    $$('.classif').forEach(function (c) {
      var id = c.getAttribute('data-id'), cats = (c.getAttribute('data-cats') || '').split('|');
      var itens = $$('.cl-item', c);
      var placar = document.createElement('p'); placar.className = 'cl-placar';
      c.appendChild(placar);
      itens.forEach(function (it, i) {
        var bts = document.createElement('div'); bts.className = 'cl-bts';
        bts.innerHTML = cats.map(function (k) { return '<button type="button" data-cat="' + EC.esc(k) + '">' + EC.esc(k) + '</button>'; }).join('');
        var p = $('p', it); p.parentNode.insertBefore(bts, p.nextSibling);
        $$('button', bts).forEach(function (b) {
          b.addEventListener('click', function () {
            estado.classif[id] = estado.classif[id] || {};
            estado.classif[id][i] = b.getAttribute('data-cat'); salvar(); pintar(); atualizarProgresso();
          });
        });
      });
      function pintar() {
        var r = estado.classif[id] || {}, certas = 0, resp = 0;
        itens.forEach(function (it, i) {
          var certo = it.getAttribute('data-certo'), esc = r[i];
          it.classList.toggle('resp', esc != null);
          $$('.cl-bts button', it).forEach(function (b) {
            var cat = b.getAttribute('data-cat');
            b.classList.remove('escolhida', 'ok', 'nok', 'correta');
            if (esc == null) return;
            if (cat === esc) b.classList.add('escolhida', cat === certo ? 'ok' : 'nok');
            else if (cat === certo) b.classList.add('correta');
          });
          if (esc != null) { resp++; if (esc === certo) certas++; }
        });
        placar.textContent = resp ? ('Você classificou ' + resp + ' de ' + itens.length + ' · ' + certas + ' coincidem com a leitura do guia.') : 'Escolha uma opção em cada item para ver o comentário.';
      }
      pintar();
    });
  }

  /* ---------- mapa de aprendizagem ---------- */
  function iniciarMapa() {
    var itens = $$('.mapa-item'); if (!itens.length) return;
    var rot = { sim: 'Domino', parcial: 'Domino parcialmente', nao: 'Ainda não domino' };
    itens.forEach(function (it) {
      var i = it.getAttribute('data-i');
      var resp = document.createElement('div'); resp.className = 'mapa-resp';
      resp.innerHTML = Object.keys(rot).map(function (v) { return '<button type="button" class="pilula" data-v="' + v + '">' + rot[v] + '</button>'; }).join('');
      it.appendChild(resp);
      $$('.pilula', resp).forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-v');
          estado.mapa[i] = estado.mapa[i] === v ? null : v; salvar(); pintar();
        });
      });
      function pintar() {
        $$('.pilula', resp).forEach(function (b) { b.classList.toggle('on', estado.mapa[i] === b.getAttribute('data-v')); });
        resumo();
      }
      pintar();
    });
    function resumo() {
      var el = $('#mapa-resumo'); if (!el) return;
      var n = { sim: 0, parcial: 0, nao: 0 };
      itens.forEach(function (it) { var v = estado.mapa[it.getAttribute('data-i')]; if (n[v] != null) n[v]++; });
      var tot = itens.length;
      el.innerHTML = '<div class="mapa-resumo">' + ['sim', 'parcial', 'nao'].map(function (k) {
        return n[k] ? '<span class="mr-' + k + '" style="width:' + (100 * n[k] / tot) + '%"></span>' : '';
      }).join('') + '</div><div class="mapa-leg"><span><i class="mr-sim"></i>Domino: ' + n.sim + '</span><span><i class="mr-parcial"></i>Parcialmente: ' + n.parcial +
        '</span><span><i class="mr-nao"></i>Ainda não: ' + n.nao + '</span><span>Sem resposta: ' + (tot - n.sim - n.parcial - n.nao) + '</span></div>';
    }
  }

  /* ---------- reflexões livres ---------- */
  function iniciarReflexoes() {
    $$('textarea[data-refl]').forEach(function (ta) {
      var id = ta.getAttribute('data-refl'), t;
      ta.value = estado.refl[id] || '';
      var salvo = ta.parentNode.querySelector('.salvo');
      ta.addEventListener('input', function () {
        estado.refl[id] = ta.value; clearTimeout(t);
        t = setTimeout(function () { salvar(); if (salvo) { salvo.classList.add('vis'); setTimeout(function () { salvo.classList.remove('vis'); }, 1400); } }, 400);
      });
    });
  }

  /* ---------- diagrama das cinco forças ---------- */
  function iniciarForcas() {
    $$('.forcas-bloco').forEach(function (bl) {
      var painel = $('.forcas-painel', bl), bts = $$('.fz', bl);
      function abrir(f) {
        var tpl = $('template[data-fz="' + f + '"]', bl);
        bts.forEach(function (b) { b.classList.toggle('ativa', b.getAttribute('data-f') === f); b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === f)); });
        if (tpl && painel) painel.innerHTML = tpl.innerHTML;
      }
      bts.forEach(function (b) { b.addEventListener('click', function () { abrir(b.getAttribute('data-f')); }); });
    });
  }

  /* ---------- matriz barreiras de entrada x saída ---------- */
  function iniciarMatriz() {
    $$('.matriz-bloco').forEach(function (bl) {
      var painel = $('.matriz-painel', bl), cels = $$('.mx-cel', bl);
      cels.forEach(function (c) {
        c.addEventListener('click', function () {
          var q = c.getAttribute('data-q'), tpl = $('template[data-mx="' + q + '"]', bl);
          cels.forEach(function (x) { x.classList.toggle('ativa', x === c); x.setAttribute('aria-pressed', String(x === c)); });
          if (tpl) painel.innerHTML = tpl.innerHTML;
        });
      });
    });
  }

  /* ---------- widgets numéricos ---------- */
  function fmt(n, d) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function iniciarWidgets() {
    $$('[data-widget]').forEach(function (w) {
      var tipo = w.getAttribute('data-widget');
      var inputs = $$('input', w);
      function v(nome) { var el = $('[name="' + nome + '"]', w); return el ? parseFloat(el.value) : 0; }
      function out(nome, txt) { $$('output[for="' + nome + '"], [data-out="' + nome + '"]', w).forEach(function (o) { o.textContent = txt; }); }
      // só para HTML montado aqui com números formatados (nada digitado pelo usuário)
      function outH(nome, html) { $$('[data-out="' + nome + '"]', w).forEach(function (o) { o.innerHTML = html; }); }
      function larg(sel, pct) { $$(sel, w).forEach(function (b) { b.style.width = Math.max(0, Math.min(100, pct)) + '%'; }); }
      function pos(sel, pct) { $$(sel, w).forEach(function (b) { b.style.left = Math.max(0, Math.min(100, pct)) + '%'; }); }
      function vered(cls, txt) { var el = $('[data-out="vered"]', w); if (el) { el.className = 'veredito ' + cls; el.textContent = txt; } }
      function rs(x, d) { return (x < 0 ? '−' : '') + 'R$ ' + fmt(Math.abs(x), d || 0); }
      function mil(x) { return (x < 0 ? '−' : '') + 'R$ ' + fmt(Math.abs(x), 1) + ' mil'; }
      function mi(x) { return (x < -0.005 ? '−' : '') + 'R$ ' + fmt(Math.abs(x), 1) + ' mi'; }
      function st(m, d) {   // situação de uma empresa a partir da margem
        return Math.abs(m) < 0.05 ? '<span class="st-zero">empata (lucro zero)</span>' :
          (m > 0 ? '<span class="st-ok">lucra ' + d(m) + '</span>' : '<span class="st-neg">perde ' + d(-m) + '</span>');
      }
      function calc() {
        if (tipo === 'custofixo') {
          // por R$ 100 mil de receita com a fábrica cheia; insumos são custo variável, o fixo não muda
          var occ = v('occ'); out('occ', fmt(occ) + '%');
          ['a', 'b'].forEach(function (k) { out('ins_' + k, fmt(v('ins_' + k)) + '%'); out('fix_' + k, fmt(v('fix_' + k)) + '%'); });
          var res = ['a', 'b'].map(function (k) {
            var ins = v('ins_' + k), fix = v('fix_' + k), va = 100 - ins;
            var custoTotal = ins + fix, fixTot = custoTotal ? 100 * fix / custoTotal : 0;
            var fixVa = va > 0 ? 100 * fix / va : 999;
            return { ins: ins, fix: fix, va: va, fixTot: fixTot, fixVa: fixVa, equil: Math.min(fixVa, 999),
              cheio: 100 - custoTotal, noOcc: occ * va / 100 - fix };
          });
          ['a', 'b'].forEach(function (k, i) {
            var r = res[i];
            out('va_' + k, fmt(r.va) + ' de cada 100');
            out('vaN_' + k, fmt(r.va)); out('insN_' + k, fmt(r.ins)); out('fixN_' + k, fmt(r.fix));
            out('ft_' + k, fmt(r.fixTot) + '%');
            out('fv_' + k, r.fixVa > 500 ? '—' : fmt(r.fixVa) + '%');
            out('eq_' + k, r.equil > 100 ? 'não cobre o custo fixo' : fmt(r.equil) + '% da capacidade');
            larg('[data-barra="ft_' + k + '"]', r.fixTot);
            larg('[data-barra="eq_' + k + '"]', r.equil);
            larg('[data-seg="ins_' + k + '"]', r.ins);
            larg('[data-seg="fix_' + k + '"]', Math.min(r.fix, 100 - r.ins));
            larg('[data-seg="luc_' + k + '"]', r.cheio);
            out('cheio_' + k, mil(r.cheio));
            outH('occ_' + k, st(r.noOcc, mil));
            outH('expl_' + k, r.va <= 0 ? 'não sobra nada depois dos insumos, e o custo fixo nunca é coberto.' :
              'de cada R$ 100 mil vendidos, R$ ' + fmt(r.ins) + ' mil vão para os fornecedores e sobram <strong>R$ ' + fmt(r.va) + ' mil</strong> de valor adicionado. Para pagar R$ ' + fmt(r.fix) + ' mil de custo fixo, ela precisa vender ' + fmt(r.fix) + ' ÷ ' + fmt(r.va) + ' = <strong>' + (r.equil > 100 ? 'mais do que a fábrica produz' : fmt(r.equil) + '% da capacidade') + '</strong>.');
          });
          var maior = res[0].equil > res[1].equil ? 'A' : (res[1].equil > res[0].equil ? 'B' : null);
          var fa = Math.round(res[0].fixTot * 10), fb = Math.round(res[1].fixTot * 10);
          var maiorFT = fa > fb ? 'A' : (fb > fa ? 'B' : null);
          vered(maior && maior !== maiorFT ? 'ruim' : 'neutro', !maior ? 'As duas precisam da mesma ocupação para cobrir os custos fixos.' :
            ('A empresa ' + maior + ' precisa encher mais a fábrica para cobrir o custo fixo' +
              (maiorFT && maior !== maiorFT ? ', embora tenha a MENOR fatia de custo fixo no custo total. É o ponto de Porter: o que pesa é o custo fixo em relação ao valor adicionado.' :
                (!maiorFT ? ', embora as duas tenham a mesma fatia de custo fixo no custo total. Essa fatia, sozinha, não mostra a pressão.' : '.'))));
          var perde = res.filter(function (r) { return r.noOcc < -0.05; }).length;
          out('vered2', occ >= 100 ? 'Com a fábrica cheia, as duas cobrem os custos. Baixe a ocupação para ver quem sofre primeiro.' :
            (perde === 2 ? 'Com ' + fmt(occ) + '% de ocupação, as duas perdem dinheiro: as duas têm motivo para cortar preço e encher a fábrica.' :
              (perde === 1 ? 'Com ' + fmt(occ) + '% de ocupação, só a empresa ' + (res[0].noOcc < -0.05 ? 'A' : 'B') + ' perde dinheiro. É ela que fica tentada a baixar o preço para vender mais, e é assim que começa a guerra de preços.' :
                'Com ' + fmt(occ) + '% de ocupação, as duas ainda cobrem o custo fixo.')));
        } else if (tipo === 'etanol') {
          var g = v('gas'), e = v('eta'), lim = v('lim'), kml = v('kml');
          out('gas', 'R$ ' + fmt(g, 2)); out('eta', 'R$ ' + fmt(e, 2)); out('lim', fmt(lim) + '%'); out('kml', fmt(kml, 1) + ' km/l');
          var kmle = kml * lim / 100, razao = g ? 100 * e / g : 0, teto = g * lim / 100;
          var cg = 100 / kml * g, ce = 100 / kmle * e, mx = Math.max(cg, ce);
          out('kmle', fmt(kmle, 1) + ' km/l'); out('razao', fmt(razao, 1) + '%'); out('teto', 'R$ ' + fmt(teto, 2));
          out('cg', 'R$ ' + fmt(cg, 2)); out('ce', 'R$ ' + fmt(ce, 2));
          larg('[data-barra="cg"]', 100 * cg / mx); larg('[data-barra="ce"]', 100 * ce / mx);
          var folga = teto - e;
          outH('folga', Math.abs(folga) < 0.005 ? 'o etanol está <strong>exatamente no teto</strong>.' : (folga > 0 ?
            'o etanol está <strong>R$ ' + fmt(folga, 2) + ' abaixo do teto</strong>: as usinas ainda teriam essa margem para subir o preço antes de perder o motorista flex.' :
            'o etanol está <strong>R$ ' + fmt(-folga, 2) + ' acima do teto</strong>: rodar com ele ficou mais caro que com gasolina.'));
          vered(razao <= lim ? 'bom' : 'ruim', razao <= lim ? 'Para o motorista com carro flex, o etanol compensa: rodar 100 km sai por ' + rs(ce, 2) + ', contra ' + rs(cg, 2) + ' com gasolina.' :
            'O etanol passou do teto: rodar 100 km com ele sai por ' + rs(ce, 2) + ', contra ' + rs(cg, 2) + ' com gasolina. O motorista flex tende a migrar para a gasolina, o substituto.');
        } else if (tipo === 'piso') {
          // três concorrentes com custos diferentes; a pressão dos compradores empurra o preço para baixo
          var cs = [v('c1'), v('c2'), v('c3')], press = v('press'), p0 = 120;
          ['c1', 'c2', 'c3'].forEach(function (k, i) { out(k, 'R$ ' + fmt(cs[i])); });
          out('press', fmt(press) + '%');
          var ord = cs.slice().sort(function (a, b) { return a - b; });
          var piso2 = ord[1];                                   // custo do 2º mais eficiente
          var preco = p0 - (press / 100) * (p0 - piso2);
          out('preco', fmt(preco, 1)); out('piso2', 'R$ ' + fmt(piso2)); out('queda', 'R$ ' + fmt(p0 - preco, 1));
          function esc(x) { return (x - 40) / (125 - 40) * 100; }
          pos('[data-marca="preco"]', esc(preco));
          ['c1', 'c2', 'c3'].forEach(function (k, i) {
            var mg = preco - cs[i];
            out('m_' + k, rs(mg, 1));
            larg('[data-barra="m_' + k + '"]', mg / 0.6);
            pos('[data-marca="' + k + '"]', esc(cs[i]));
            outH('st_' + k, st(mg, function (x) { return 'R$ ' + fmt(x, 1) + ' por milheiro'; }) + (mg < -0.05 ? ': não aguenta e tende a sair' : ''));
          });
          var lider = cs[0] <= ord[0];
          vered(lider ? 'bom' : 'ruim', !lider ? 'Ajuste os custos: o "líder em custo" precisa ter o menor custo dos três.' :
            (press >= 95 ? 'Pressão máxima: o preço chegou ao custo do segundo mais eficiente. Ele empata, o terceiro tem prejuízo, e o líder em custo ainda ganha R$ ' + fmt(piso2 - cs[0], 1) + ' por milheiro. É o argumento da p. 36.' :
              'Com mais pressão dos compradores, o preço cai até o custo do segundo mais eficiente (R$ ' + fmt(piso2) + '), e não abaixo disso. O líder em custo é o último a deixar de lucrar.'));
        } else if (tipo === 'premio') {
          // valores em R$ mil por moto: o líder em custo tem custo 40 e preço 44; a diferenciada cobra um prêmio sobre 44
          var cd = v('cd'), pr = v('pr'), pl = 44, cl = 40;
          out('cd', mil(cd)); out('pr', fmt(pr) + '%');
          var pd = pl * (1 + pr / 100), md = pd - cd, ml = pl - cl, dc = cd - cl, pp = pd - pl;
          var precisa = 100 * ((cd + ml) / pl - 1);
          out('pd', mil(pd)); out('md', mil(md)); out('ml', mil(ml)); out('precisa', fmt(Math.max(0, precisa), 1) + '%');
          out('dc', mil(dc)); out('pp', mil(pp));
          larg('[data-barra="md"]', md * 7); larg('[data-barra="ml"]', ml * 7);
          larg('[data-barra="dc"]', dc * 4); larg('[data-barra="pp"]', pp * 4);
          vered(md >= ml ? 'bom' : 'ruim', md >= ml ? 'A diferenciação compensa: os clientes pagam ' + mil(pp) + ' a mais pela moto, o que cobre a distância de custo de ' + mil(dc) + ' e deixa uma margem maior que a do líder em custo.' :
            'O prêmio que os clientes aceitam (' + mil(pp) + ') não cobre mais a distância de custo (' + mil(dc) + '). Seria preciso um prêmio de ' + fmt(Math.max(0, precisa), 1) + '% para empatar a margem do líder em custo: é o risco que Porter destaca na p. 46.');
        } else if (tipo === 'dissuasor') {
          // mensalidade por aluno; custo de quem já opera com escala = 95; remuneração normal do capital = 10
          var p = v('preco'), barr = v('barr'), ret = v('ret'), CO = 95, RN = 10, E = 220;
          var pdis = CO + RN + barr + ret, folg = p - pdis;
          out('preco', 'R$ ' + fmt(p)); out('barr', 'R$ ' + fmt(barr)); out('ret', 'R$ ' + fmt(ret));
          out('pdiss', 'R$ ' + fmt(pdis)); out('pos', 'R$ ' + fmt(p - ret)); out('cent', 'R$ ' + fmt(CO + barr));
          out('folga', rs(folg)); out('lest', rs(p - CO - RN));
          larg('[data-seg="op"]', 100 * CO / E); larg('[data-seg="rn"]', 100 * RN / E);
          larg('[data-seg="br"]', 100 * barr / E); larg('[data-seg="rt"]', 100 * ret / E);
          pos('[data-marca="preco"]', 100 * p / E);
          vered(folg > 2 ? 'ruim' : (folg < -2 ? 'bom' : 'neutro'), folg > 2 ?
            'O entrante entra. Mesmo depois da reação das academias atuais, ele espera cobrar R$ ' + fmt(p - ret) + ', o que paga a operação, a desvantagem de recém-chegado e a remuneração normal, e ainda sobram R$ ' + fmt(folg) + ' por aluno. O lucro alto de hoje atrai concorrência e tende a durar pouco.' :
            (folg < -2 ? 'O entrante não entra: a mensalidade está abaixo do preço dissuasivo, e ele ficaria R$ ' + fmt(-folg) + ' por aluno abaixo da remuneração normal. As academias atuais abrem mão de parte da margem e, em troca, contêm a ameaça de entrada.' :
              'Empate: a mensalidade está praticamente no preço dissuasivo. A decisão do entrante depende de detalhes e do que ele espera do futuro.'));
          out('vered2', p < CO + RN ? 'Atenção: nessa mensalidade, nem as academias atuais têm a remuneração normal do capital.' :
            'As academias atuais ganham ' + rs(p - CO - RN) + ' por aluno acima da remuneração normal.');
        } else if (tipo === 'crescimento') {
          // crescimento sustentável (nota 10, p. 66); base fictícia: ativos de R$ 400 milhões
          var giro = v('giro'), mg = v('marg'), al = v('alav'), rt = v('ret'), mk = v('merc'), A = 400;
          out('giro', fmt(giro, 2)); out('marg', fmt(mg, 1) + '%'); out('alav', fmt(al, 1)); out('ret', fmt(rt) + '%'); out('merc', fmt(mk, 1) + '%');
          var roe = giro * mg * al, g = roe * rt / 100;
          var rec = giro * A, luc = rec * mg / 100, retido = luc * rt / 100, fin = retido * al, prec = A * mk / 100, gap = g - mk;
          out('roe', fmt(roe, 1) + '%'); out('g', fmt(g, 1) + '%'); out('mk', fmt(mk, 1) + '%');
          out('rec', mi(rec)); out('luc', mi(luc)); out('retido', mi(retido)); out('fin', mi(fin)); out('prec', mi(prec));
          larg('[data-barra="g"]', g * 4); larg('[data-barra="mk"]', mk * 4);
          if (Math.abs(gap) < 0.05) vered('neutro', 'Empate: a Injeplast cresce ' + fmt(g, 1) + '% ao ano com recursos próprios, o mesmo que o mercado. Qualquer piora na margem ou no giro a faz perder participação.');
          else if (gap > 0) vered('bom', 'A Injeplast consegue acompanhar o mercado com recursos próprios: pode crescer até ' + fmt(g, 1) + '% ao ano, contra ' + fmt(mk, 1) + '% do mercado. Sobram ' + mi(fin - prec) + ' por ano além do necessário: ela tem fôlego para defender ou ganhar participação.');
          else vered('ruim', 'A Injeplast não consegue acompanhar o mercado com recursos próprios: cresce no máximo ' + fmt(g, 1) + '% ao ano, contra ' + fmt(mk, 1) + '% do mercado. Faltam ' + mi(prec - fin) + ' de ativos novos por ano. Para não perder participação, ela teria de reter mais lucro, endividar-se mais ou buscar dinheiro de fora.');
          out('vered2', gap < -0.05 ? 'Leitura estratégica: se ela não mudar a política financeira, sobra espaço no crescimento do mercado. Porter lembra que esse tipo de brecha pode atrair entrantes (p. 71), ou ser ocupado por quem tiver fôlego.' :
            (gap > 0.05 ? 'Leitura estratégica: um concorrente que se financia sozinho e cresce acima do mercado pode partir para ganhar participação. Espere uma postura mais ofensiva.' :
              'Leitura estratégica: no empate, a política financeira vira o sinal a vigiar. Um corte de dividendos ou uma dívida nova antecipam uma ofensiva.'));
        } else if (tipo === 'retaliacao') {
          // mercado fictício de R$ 100 milhões por ano: cada ponto de participação vale R$ 1 milhão
          var pa = v('a'), pd = v('d'), cc = v('c'), pg = v('g'), mc = v('m');
          out('a', fmt(pa) + '%'); out('d', fmt(pd) + '%'); out('c', fmt(cc) + '%'); out('g', fmt(pg) + (pg === 1 ? ' ponto' : ' pontos')); out('m', fmt(mc) + '%');
          var ge = Math.min(pg, pd);
          var seg = pd * cc / 100, nao = ge * mc / 100, ab = pa * cc / 100, ag = ge * (mc - cc) / 100, alq = ag - ab;
          out('seg', mi(seg)); out('nao', mi(nao)); out('ab', mi(ab)); out('ag', mi(ag)); out('al', mi(alq)); out('ar', mi(-ab));
          out('dv', mi(pd)); out('av', mi(pa)); out('gv', mi(ge));
          var m1 = Math.max(seg, nao, 0.1), m2 = Math.max(ab, Math.abs(ag), 0.1);
          larg('[data-barra="seg"]', 100 * seg / m1); larg('[data-barra="nao"]', 100 * nao / m1);
          larg('[data-barra="ab"]', 100 * ab / m2); larg('[data-barra="ag"]', 100 * Math.max(0, ag) / m2);
          if (pa + pd > 100) vered('neutro', 'Ajuste os controles: as participações do líder e do atacante somam mais de 100%.');
          else if (seg > nao + 0.005) vered('bom', 'O líder fica paralisado: acompanhar o corte custa ' + mi(seg) + ' por ano, e não acompanhar custa ' + mi(nao) + '. Para ele, sai mais barato perder participação do que baixar o preço de todas as suas vendas.');
          else if (nao > seg + 0.005) vered('ruim', 'O líder revida: acompanhar o corte custa ' + mi(seg) + ', menos que os ' + mi(nao) + ' que ele perderia sem reagir. E, se ele acompanhar, o atacante não ganha clientes e perde ' + mi(ab) + ' na própria base.');
          else vered('neutro', 'Empate: para o líder, acompanhar ou não custa o mesmo (' + mi(seg) + '). A decisão dependerá de metas e de hipóteses, não da conta.');
          out('vered2', (mc <= cc ? 'O corte é maior ou igual à margem: cada venda nova dá prejuízo. ' : '') +
            (alq > 0.005 ? 'Para o atacante, o ataque compensa se o líder não reagir: ganha ' + mi(ag) + ' nas vendas novas, perde ' + mi(ab) + ' na base e fica ' + mi(alq) + ' à frente.' :
              (alq < -0.005 ? 'Para o atacante, o ataque não compensa nem se o líder ficar parado: perde ' + mi(ab) + ' na base e o resultado nas vendas novas é ' + mi(ag) + ' (saldo de ' + mi(alq) + ').' :
                'Para o atacante, o ataque empata mesmo que o líder não reaja.')) +
            (pg > pd ? ' (Os pontos ganhos foram limitados à participação do líder.)' : ''));
        } else if (tipo === 'credibilidade') {
          // cap. 4: anúncio de capacidade da Injeplast; a Plastisul amplia ou adia? (valores em R$ milhões, 5 anos)
          var pc = v('p'), gs = v('gs'), gd = v('gd'), q = pc / 100;
          out('p', fmt(pc) + '%'); out('gs', mi(gs)); out('gd', mi(gd));
          var ev = (1 - q) * gs + q * gd, lim = gs > 0 && gd < 0 ? 100 * gs / (gs - gd) : null;
          out('so', mi(gs)); out('as', mi(gd)); out('ev', mi(ev)); out('pn', fmt(100 - pc) + '%'); out('pp', fmt(pc) + '%');
          out('lim', lim == null ? '—' : fmt(lim) + '%');
          var mx = Math.max(Math.abs(gs), Math.abs(gd), Math.abs(ev), 0.1);
          larg('[data-barra="so"]', 100 * Math.abs(gs) / mx); larg('[data-barra="as"]', 100 * Math.abs(gd) / mx); larg('[data-barra="ev"]', 100 * Math.abs(ev) / mx);
          [['so', gs], ['as', gd], ['ev', ev]].forEach(function (x) { $$('[data-barra="' + x[0] + '"]', w).forEach(function (b) { b.className = x[1] < 0 ? 'cor-b' : (x[0] === 'ev' ? 'cor-a' : 'cor-c'); }); });
          if (gs <= 0) vered('neutro', 'Mesmo sozinha, a nova linha não dá resultado positivo: a decisão de não ampliar independe do anúncio.');
          else if (gd >= 0) vered('bom', 'Mesmo que as duas ampliem, a nova linha dá resultado positivo: o anúncio da Injeplast não deveria mudar a decisão.');
          else if (ev > 0.05) vered('bom', 'Vale seguir com a ampliação: com ' + fmt(pc) + '% de chance de a Injeplast construir, o resultado esperado é de ' + mi(ev) + '. O anúncio só mudaria a decisão se essa chance passasse de ' + fmt(lim) + '%.');
          else if (ev < -0.05) vered('ruim', 'Melhor adiar: com ' + fmt(pc) + '% de chance de a Injeplast construir, o resultado esperado é de ' + mi(ev) + '. Acima de ' + fmt(lim) + '%, ampliar deixa de compensar.');
          else vered('neutro', 'Empate: com ' + fmt(pc) + '% de chance, ampliar ou adiar dá o mesmo resultado esperado. A chance está no limiar de ' + fmt(lim) + '%: vale buscar mais sinais antes de decidir.');
          out('vered2', lim == null ? '' : 'Um blefe só precisa fazer a Plastisul acreditar que a chance passa de ' + fmt(lim) + '%. Por isso a pergunta não é o que a Injeplast anunciou, e sim o que sustenta o anúncio (p. 79, nota 5).');
        } else if (tipo === 'cruzado') {
          // cap. 4: o Café Serra revida no mercado do Café Aurora (mercados de R$ 100 milhões: 1 ponto = R$ 1 milhão)
          var s = v('s'), h = v('h'), cz = v('c'), gz = v('g'), mz = v('m'), DIR = 6, GAN = 0.7;
          out('s', fmt(s) + '%'); out('h', fmt(h) + '%'); out('c', fmt(cz) + '%'); out('g', fmt(gz) + (gz === 1 ? ' ponto' : ' pontos')); out('m', fmt(mz) + '%');
          var gq = s > 0 ? Math.min(gz, h) : 0;
          var cs = s * cz / 100, am = h * cz / 100, an = gq * mz / 100, dano = s > 0 ? Math.min(am, an) : 0;
          out('cs', mi(cs)); out('dir', mi(DIR)); out('am', mi(am)); out('an', mi(an)); out('dano', mi(dano)); out('gan', mi(GAN));
          out('sv', mi(s)); out('hv', mi(h)); out('gv', mi(gq));
          var m1z = Math.max(DIR, cs, 0.1), m2z = Math.max(am, an, GAN, 0.1);
          larg('[data-barra="dir"]', 100 * DIR / m1z); larg('[data-barra="cs"]', 100 * cs / m1z);
          larg('[data-barra="am"]', 100 * am / m2z); larg('[data-barra="an"]', 100 * an / m2z); larg('[data-barra="gan"]', 100 * GAN / m2z);
          if (s + h > 100) vered('neutro', 'Ajuste os controles: as participações do Serra e do Aurora somam mais de 100%.');
          else if (s === 0) vered('neutro', 'Sem vendas nesse mercado, o Serra não tem onde revidar: entrar do zero seria caro e lento. Uma pequena posição no mercado do rival funciona como dissuasão (p. 85).');
          else if (dano > GAN + 0.005 && dano + 0.005 >= cs) vered('bom', 'O ataque no Sul deixou de compensar para o Aurora: o contra-ataque lhe impõe ' + mi(dano) + ' por ano, mais que os ' + mi(GAN) + ' que ele ganha atacando. Para o Serra, revidar custa ' + mi(cs) + ', contra ' + mi(DIR) + ' para acompanhar o corte no Sul. O Aurora tem um bom motivo para recuar.');
          else if (dano > GAN + 0.005) vered('ruim', 'O ataque no Sul deixa de compensar para o Aurora (dano de ' + mi(dano) + ' contra ganho de ' + mi(GAN) + '), mas a resposta sai cara: o Serra gasta ' + mi(cs) + ' para impor esse dano. Sem assimetria de participações, o contra-ataque perde a vantagem.');
          else vered('neutro', 'Um aviso, não uma punição: o dano que o Serra consegue impor (' + mi(dano) + ') não passa dos ' + mi(GAN) + ' que o Aurora ganha no Sul. O recado é que o Serra pode subir a aposta se o ataque continuar (p. 85).');
          out('vered2', s > 0 && cs > 0 ? 'Cada R$ 1 que o Serra gasta revidando impõe ' + rs(dano / cs, 2) + ' de dano ao Aurora.' + (gz > h ? ' (Os pontos tomados foram limitados à participação do Aurora.)' : '') : '');
        } else if (tipo === 'dilema') {
          // cap. 5: Plastisul mantém ou corta o preço? (resultados anuais em R$ milhões)
          var nn = v('n'), co = v('c'), tt = v('t'), ww = v('w');
          var miI = function (x) { return (x < 0 ? '−' : '') + 'R$ ' + fmt(Math.abs(x)) + ' mi'; };
          out('n', fmt(nn) + (nn === 1 ? ' ano' : ' anos')); out('c', miI(co)); out('t', miI(tt)); out('w', miI(ww));
          out('m-mm', miI(co)); out('m-mc', miI(ww - 1)); out('m-cm', miI(tt)); out('m-cc', miI(ww));
          var coop = nn * co, corte = tt + (nn - 1) * ww;
          out('coop', miI(coop)); out('corte', miI(corte)); out('cn', fmt(nn)); out('w1', fmt(nn - 1));
          var mxd = Math.max(Math.abs(coop), Math.abs(corte), 0.1);
          larg('[data-barra="coop"]', 100 * Math.max(0, coop) / mxd); larg('[data-barra="corte"]', 100 * Math.max(0, corte) / mxd);
          var limd = co > ww ? (tt - ww) / (co - ww) : null;
          out('lim', limd == null ? 'qualquer horizonte: com esses números, a guerra rende tanto quanto manter' :
            (limd <= 1 ? '1 ano: com esses números, cortar não rende mais nem numa rodada só' : fmt(limd, 1) + (limd < 2 ? ' ano' : ' anos')));
          if (coop > corte) vered('bom', 'Manter o preço compensa: ' + miI(coop) + ' em ' + fmt(nn) + (nn === 1 ? ' ano' : ' anos') + ', contra ' + miI(corte) + ' se cortar agora.');
          else if (corte > coop) vered('ruim', 'Cortar o preço compensa: ' + miI(corte) + ' em ' + fmt(nn) + (nn === 1 ? ' ano' : ' anos') + ', contra ' + miI(coop) + ' se mantiver. E a Injeplast faz a mesma conta.');
          else vered('neutro', 'Empate: manter ou cortar rende ' + miI(coop) + ' no horizonte.');
          out('vered2', co > ww ? 'Cada ano a mais de convivência soma ' + miI(co - ww) + ' a favor de manter o preço: é a diferença entre o resultado cooperativo e o da guerra.' :
            'Se a guerra rende tanto quanto manter o preço, a retaliação não pune ninguém, e nada segura o corte.');
        } else if (tipo === 'defasagem') {
          // cap. 5: programa de migração da Vértice Saúde, 36 meses (R$ mil por mês)
          var ll = v('l'), gg = v('g'), rr = v('r');
          var kmil = function (x) { return (x < 0 ? '−' : '') + 'R$ ' + fmt(Math.abs(x)) + ' mil'; };
          var meses = function (x, d) { return fmt(x, d || 0) + (x >= 2 || x === 0 ? ' meses' : ' mês'); };
          out('l', meses(ll)); out('g', kmil(gg)); out('r', kmil(rr)); out('l2', fmt(36 - ll));
          var antes = ll * gg, depois = (36 - ll) * rr, total = antes + depois;
          out('antes', kmil(antes)); out('depois', kmil(depois)); out('total', kmil(total));
          var mxa = Math.max(Math.abs(antes), Math.abs(depois), Math.abs(total), 1);
          larg('[data-barra="antes"]', 100 * Math.abs(antes) / mxa); larg('[data-barra="depois"]', 100 * Math.abs(depois) / mxa); larg('[data-barra="total"]', 100 * Math.abs(total) / mxa);
          $$('[data-barra="depois"]', w).forEach(function (b) { b.className = depois < 0 ? 'cor-b' : 'cor-c'; });
          $$('[data-barra="total"]', w).forEach(function (b) { b.className = total < 0 ? 'cor-b' : 'cor-a'; });
          if (rr >= 0) out('lstar', gg > 0 || rr > 0 ? '0 mês: com uma resposta branda, qualquer demora compensa' : '36 meses: sem ganho nenhum, o programa não compensa');
          else if (gg <= 0) out('lstar', '36 meses: sem ganho antes da resposta, o programa nunca compensa');
          else { var ls = -36 * rr / (gg - rr); out('lstar', meses(ls, 1)); }
          if (total > 0) vered('bom', 'O ataque compensa: em 36 meses, o programa rende ' + kmil(total) + '.');
          else if (total < 0) vered('ruim', 'A retaliação deixa a Vértice pior do que começou: o programa perde ' + kmil(-total) + ' em 36 meses.');
          else vered('neutro', 'Empate: em 36 meses, o programa não ganha nem perde.');
          out('vered2', 'Com essa dureza, cada mês a mais de demora vale ' + kmil(gg - rr) + ' para a Vértice' + (rr < 0 ? ': o ganho do mês mais a perda que ela deixa de ter.' : '.'));
        } else if (tipo === 'base') {
          // cap. 5: a Bom Grão nega a base à franquia de confeitaria (R$ mil)
          var mm = v('m'), hh = v('h'), gb = v('g'), dd = v('d'), JOGO = 288;
          var kmilB = function (x) { return (x < 0 ? '−' : '') + 'R$ ' + fmt(Math.abs(x)) + ' mil'; };
          var g2 = gb * (1 - dd / 100), fh = Math.min(mm, g2 * hh), custo = 0.25 * dd * hh, tm = g2 > 0 ? mm / g2 : Infinity;
          var dmin = Math.max(0, 1 - mm / (gb * hh)), bate = g2 * hh >= mm - 1e-9;
          out('m', kmilB(mm)); out('h', fmt(hh) + ' meses'); out('g', mil(gb) + ' por mês'); out('d', fmt(dd) + '%'); out('dr', fmt(100 - dd) + '%');
          out('g2', mil(g2) + ' por mês'); out('fh', mil(fh)); out('custo', kmilB(custo)); out('jogo', kmilB(JOGO));
          out('tm', tm === Infinity ? 'nunca' : fmt(tm, 1) + (tm < 2 ? ' mês' : ' meses')); out('dmin', fmt(dmin * 100) + '%');
          var mxf = Math.max(mm, fh, 1), mxc = Math.max(custo, JOGO, 1);
          larg('[data-barra="fh"]', 100 * fh / mxf); larg('[data-barra="meta"]', 100 * mm / mxf);
          larg('[data-barra="custo"]', 100 * custo / mxc); larg('[data-barra="jogo"]', 100 * JOGO / mxc);
          if (bate && dd === 0) vered('ruim', 'Sem reação, a franquia bate a meta em ' + fmt(tm, 1) + ' meses e tende a ficar. A Bom Grão perde R$ 8 mil de margem por mês.');
          else if (bate) vered('ruim', 'A franquia bate a meta em ' + fmt(tm, 1) + ' meses e tende a ficar: a defesa custou ' + kmilB(custo) + ' sem mudar a decisão dela.');
          else if (custo < JOGO) vered('bom', 'A franquia fica abaixo da meta no prazo (' + mil(fh) + ' contra ' + kmilB(mm) + ') e é provável que recue. A defesa custa ' + kmilB(custo) + ', menos que os ' + kmilB(JOGO) + ' em jogo.');
          else vered('neutro', 'A franquia fica abaixo da meta no prazo e é provável que recue, mas a defesa custa ' + kmilB(custo) + ', tanto ou mais que os ' + kmilB(JOGO) + ' que ela protege.');
          out('vered2', dmin === 0 ? 'Mesmo sem reação, a franquia não bateria a meta no prazo: a defesa não seria necessária.' :
            'O freio mínimo para a franquia não bater a meta no prazo é de ' + fmt(dmin * 100) + '%.' + (!bate && dd > 0 ? ' Acima dele, cada ponto a mais só aumenta o custo.' : ''));
        }
      }
      // cenários comentados: posicionam os controles e explicam o que observar
      var cenTxt = $('[data-out="cen"]', w), cens = $$('[data-set]', w), viaCen = false;
      cens.forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          var o = JSON.parse(b.getAttribute('data-set'));
          Object.keys(o).forEach(function (k) { var el = $('[name="' + k + '"]', w); if (el) el.value = o[k]; });
          cens.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
          if (cenTxt) { cenTxt.hidden = false; cenTxt.classList.remove('apagado'); cenTxt.textContent = b.getAttribute('data-txt') || ''; }
          viaCen = true; calc(); viaCen = false;
        });
      });
      inputs.forEach(function (i) {
        i.addEventListener('input', function () {
          calc();
          if (!viaCen) { cens.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); if (cenTxt) cenTxt.classList.add('apagado'); }
        });
      });
      calc();
    });
  }

  /* ---------- dicas (passar o mouse, focar ou tocar num termo) ---------- */
  function iniciarDicas() {
    var tip = null, atual = null;
    function mostrar(el) {
      if (!tip) { tip = document.createElement('div'); tip.id = 'ec-dica'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
      tip.textContent = el.getAttribute('data-dica'); tip.style.display = 'block';
      var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
      var x = Math.max(12, Math.min(window.innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
      var y = r.top - th - 8; if (y < 70) y = r.bottom + 8;
      tip.style.left = x + 'px'; tip.style.top = y + 'px'; atual = el;
    }
    function esconder() { if (tip) tip.style.display = 'none'; atual = null; }
    function alvo(e) { return e.target && e.target.closest ? e.target.closest('.dica[data-dica]') : null; }
    document.addEventListener('mouseover', function (e) { var d = alvo(e); if (d) mostrar(d); });
    document.addEventListener('mouseout', function (e) { var d = alvo(e); if (d && !d.contains(e.relatedTarget)) esconder(); });
    document.addEventListener('focusin', function (e) { var d = alvo(e); if (d) mostrar(d); });
    document.addEventListener('focusout', function (e) { if (alvo(e)) esconder(); });
    document.addEventListener('click', function (e) { var d = alvo(e); if (d) { if (atual !== d) mostrar(d); } else if (atual) esconder(); });
    window.addEventListener('scroll', esconder, { passive: true });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') esconder(); });
  }

  /* ---------- filtros dos casos ---------- */
  function iniciarFiltros() {
    $$('.filtros[data-alvo]').forEach(function (f) {
      var alvo = $(f.getAttribute('data-alvo')); if (!alvo) return;
      var bts = $$('.filtro', f);
      bts.forEach(function (b) {
        b.addEventListener('click', function () {
          bts.forEach(function (x) { x.classList.toggle('on', x === b); });
          var v = b.getAttribute('data-f');
          $$('.caso', alvo).forEach(function (c) { c.hidden = !(v === 'todos' || (' ' + c.getAttribute('data-porte') + ' ').indexOf(' ' + v + ' ') >= 0); });
        });
      });
    });
  }

  /* ---------- glossário ---------- */
  function iniciarGlossario() {
    var b = $('#busca-glossario'); if (!b) return;
    b.addEventListener('input', function () {
      var t = b.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      $$('.glossario > div').forEach(function (d) {
        var s = d.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        d.hidden = t && s.indexOf(t) < 0;
      });
    });
  }

  /* =========================================================
     Página inicial (hub)
     ========================================================= */
  function iniciarHub() {
    $$('[data-hub-cap]').forEach(function (el) {
      var cap = el.getAttribute('data-hub-cap'), total = parseInt(el.getAttribute('data-total'), 10) || 1;
      var st = EC.ler(cap, null), feitos = st && st.feitos ? Object.keys(st.feitos).filter(function (k) { return st.feitos[k]; }).length : 0;
      var pct = Math.round(100 * feitos / total);
      var b = $('[data-hub-barra]', el), t = $('[data-hub-txt]', el);
      if (b) b.style.width = pct + '%';
      if (t) t.textContent = feitos ? (feitos + ' de ' + total + ' módulos concluídos') : 'Ainda não iniciado';
    });
    var diags = EC.ler('diagnosticos', null), d = $('[data-hub-diag]');
    if (d) d.textContent = diags && diags.lista && diags.lista.length ? (diags.lista.length + (diags.lista.length > 1 ? ' diagnósticos salvos' : ' diagnóstico salvo')) : 'Nenhum diagnóstico salvo ainda';
    var estr = EC.ler('estrategias', null), e = $('[data-hub-estr]');
    if (e) e.textContent = estr && estr.lista && estr.lista.length ? (estr.lista.length + (estr.lista.length > 1 ? ' análises de estratégia salvas' : ' análise de estratégia salva')) : 'Nenhuma análise de estratégia salva ainda';
    var conc = EC.ler('concorrentes', null), cn = $('[data-hub-conc]');
    if (cn) cn.textContent = conc && conc.lista && conc.lista.length ? (conc.lista.length + (conc.lista.length > 1 ? ' análises de concorrentes salvas' : ' análise de concorrente salva')) : 'Nenhuma análise de concorrente salva ainda';
    var sin = EC.ler('sinais', null), sn = $('[data-hub-sin]');
    if (sn) sn.textContent = sin && sin.lista && sin.lista.length ? (sin.lista.length + (sin.lista.length > 1 ? ' leituras de sinais salvas' : ' leitura de sinais salva')) : 'Nenhuma leitura de sinais salva ainda';
    var mov = EC.ler('movimentos', null), mv = $('[data-hub-mov]');
    if (mv) mv.textContent = mov && mov.lista && mov.lista.length ? (mov.lista.length + (mov.lista.length > 1 ? ' planos de movimento salvos' : ' plano de movimento salvo')) : 'Nenhum plano de movimento salvo ainda';
  }

  document.addEventListener('DOMContentLoaded', function () {
    montarMenuDados();
    if (document.body.hasAttribute('data-cap')) iniciarCapitulo();
    else iniciarHub();
    document.documentElement.setAttribute('data-ec-pronto', '1');
  });
})();
