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
      function calc() {
        if (tipo === 'custofixo') {
          // duas empresas com o mesmo preço; muda a fração comprada de fora (insumos) e o custo fixo
          ['a', 'b'].forEach(function (k) { out('ins_' + k, fmt(v('ins_' + k)) + '%'); out('fix_' + k, fmt(v('fix_' + k)) + '%'); });
          var res = ['a', 'b'].map(function (k) {
            var ins = v('ins_' + k), fix = v('fix_' + k), va = 100 - ins;   // por 100 de receita, com a fábrica cheia
            var custoTotal = ins + fix, fixTot = custoTotal ? 100 * fix / custoTotal : 0;
            var fixVa = va > 0 ? 100 * fix / va : 999;
            var equil = va > 0 ? Math.min(100 * fix / va, 999) : 999;  // ocupação mínima para cobrir o fixo
            return { va: va, fixTot: fixTot, fixVa: fixVa, equil: equil, lucro: 100 - custoTotal };
          });
          ['a', 'b'].forEach(function (k, i) {
            var r = res[i];
            out('va_' + k, fmt(r.va) + ' de cada 100');
            out('ft_' + k, fmt(r.fixTot) + '%');
            out('fv_' + k, r.fixVa > 500 ? '—' : fmt(r.fixVa) + '%');
            out('eq_' + k, r.equil > 100 ? 'não cobre o custo fixo' : fmt(r.equil) + '% da capacidade');
            var b1 = $('[data-barra="ft_' + k + '"]', w), b2 = $('[data-barra="eq_' + k + '"]', w);
            if (b1) b1.style.width = Math.min(100, r.fixTot) + '%';
            if (b2) b2.style.width = Math.min(100, r.equil) + '%';
          });
          var vered = $('[data-out="vered"]', w);
          if (vered) {
            var maior = res[0].equil > res[1].equil ? 'A' : (res[1].equil > res[0].equil ? 'B' : null);
            var maiorFT = res[0].fixTot > res[1].fixTot ? 'A' : (res[1].fixTot > res[0].fixTot ? 'B' : null);
            vered.className = 'veredito ' + (maior && maior !== maiorFT ? 'ruim' : 'neutro');
            vered.textContent = !maior ? 'As duas precisam da mesma ocupação para cobrir os custos fixos.' :
              ('A empresa ' + maior + ' precisa encher mais a fábrica para cobrir o custo fixo' +
                (maiorFT && maior !== maiorFT ? ', embora tenha a MENOR fatia de custo fixo no custo total. É o ponto de Porter.' : '.'));
          }
        } else if (tipo === 'etanol') {
          var g = v('gas'), e = v('eta'), lim = v('lim');
          out('gas', 'R$ ' + fmt(g, 2)); out('eta', 'R$ ' + fmt(e, 2)); out('lim', fmt(lim) + '%');
          var razao = g ? 100 * e / g : 0, teto = g * lim / 100;
          out('razao', fmt(razao, 1) + '%');
          out('teto', 'R$ ' + fmt(teto, 2));
          var vd = $('[data-out="vered"]', w);
          if (vd) {
            vd.className = 'veredito ' + (razao <= lim ? 'bom' : 'ruim');
            vd.textContent = razao <= lim ? 'Para o motorista com carro flex, o etanol compensa: ele está abaixo do teto imposto pela gasolina.' :
              'O etanol passou do teto: o motorista com carro flex tende a migrar para a gasolina, o substituto.';
          }
        } else if (tipo === 'piso') {
          // três concorrentes com custos diferentes; a pressão dos compradores empurra o preço para baixo
          var cs = [v('c1'), v('c2'), v('c3')], press = v('press'), p0 = 120;
          ['c1', 'c2', 'c3'].forEach(function (k, i) { out(k, fmt(cs[i])); });
          out('press', fmt(press) + '%');
          var ord = cs.slice().sort(function (a, b) { return a - b; });
          var piso2 = ord[1];                                   // custo do 2º mais eficiente
          var preco = p0 - (press / 100) * (p0 - piso2);
          out('preco', fmt(preco, 1));
          var nomes = ['Líder em custo', 'Concorrente B', 'Concorrente C'];
          ['c1', 'c2', 'c3'].forEach(function (k, i) {
            var mg = preco - cs[i];
            out('m_' + k, mg < 0 ? 'prejuízo (' + fmt(mg, 1) + ')' : fmt(mg, 1));
            var bar = $('[data-barra="m_' + k + '"]', w);
            if (bar) { bar.style.width = Math.max(0, Math.min(100, mg / 0.6)) + '%'; }
          });
          var vp = $('[data-out="vered"]', w);
          if (vp) {
            var lider = cs[0] <= ord[0];
            vp.className = 'veredito ' + (lider ? 'bom' : 'ruim');
            vp.textContent = !lider ? 'Ajuste os custos: o "líder em custo" precisa ter o menor custo dos três.' :
              (press >= 95 ? 'Pressão máxima: o preço chegou ao custo do segundo mais eficiente. Ele empata, o terceiro tem prejuízo, e o líder em custo ainda ganha ' + fmt(piso2 - cs[0], 1) + ' por unidade. É o argumento da p. 36.' :
                'Com mais pressão dos compradores, o preço cai até o custo do segundo mais eficiente (' + fmt(piso2) + '), e não abaixo disso. O líder em custo é o último a deixar de lucrar.');
          }
        } else if (tipo === 'premio') {
          // o líder em custo tem custo 100 e preço 110; o diferenciado tem custo maior e cobra um prêmio
          var cd = v('cd'), pr = v('pr'), pl = 110, cl = 100;
          out('cd', fmt(cd)); out('pr', fmt(pr) + '%');
          var pd = pl * (1 + pr / 100), md = pd - cd, ml = pl - cl;
          var precisa = 100 * ((cd + ml) / pl - 1);
          out('pd', fmt(pd, 1)); out('md', fmt(md, 1)); out('ml', fmt(ml, 1)); out('precisa', fmt(Math.max(0, precisa), 1) + '%');
          var bd = $('[data-barra="md"]', w), bl = $('[data-barra="ml"]', w);
          if (bd) bd.style.width = Math.max(0, Math.min(100, md * 2.5)) + '%';
          if (bl) bl.style.width = Math.max(0, Math.min(100, ml * 2.5)) + '%';
          var vr = $('[data-out="vered"]', w);
          if (vr) {
            vr.className = 'veredito ' + (md >= ml ? 'bom' : 'ruim');
            vr.textContent = md >= ml ? 'O prêmio que os clientes aceitam cobre a diferença de custo: a diferenciação compensa.' :
              'A diferença de custo ficou grande demais para o prêmio que os clientes aceitam. Seria preciso um prêmio de ' + fmt(Math.max(0, precisa), 1) + '% para empatar a margem do líder em custo: é o primeiro risco da diferenciação (p. 46).';
          }
        } else if (tipo === 'dissuasor') {
          var p = v('preco'), pd = v('pdiss');
          out('preco', fmt(p)); out('pdiss', fmt(pd));
          var mk = $('[data-marca="preco"]', w), md = $('[data-marca="pdiss"]', w);
          if (mk) mk.style.left = p + '%';
          if (md) md.style.left = pd + '%';
          var vv = $('[data-out="vered"]', w);
          if (vv) {
            var dif = p - pd;
            vv.className = 'veredito ' + (dif > 3 ? 'ruim' : (dif < -3 ? 'bom' : 'neutro'));
            vv.textContent = dif > 3 ? 'Preço acima do preço dissuasivo: o entrante projeta lucro acima da média e tende a entrar. O ganho de hoje pode ser passageiro.' :
              (dif < -3 ? 'Preço abaixo do preço dissuasivo: a entrada não compensa para o entrante. A ameaça de entrada é contida, ao custo de margens menores hoje.' :
                'Preço próximo do ponto de equilíbrio: a decisão do entrante depende de detalhes e das expectativas sobre o futuro.');
          }
        }
      }
      inputs.forEach(function (i) { i.addEventListener('input', calc); });
      calc();
    });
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
  }

  document.addEventListener('DOMContentLoaded', function () {
    montarMenuDados();
    if (document.body.hasAttribute('data-cap')) iniciarCapitulo();
    else iniciarHub();
    document.documentElement.setAttribute('data-ec-pronto', '1');
  });
})();
