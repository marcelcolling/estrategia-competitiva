"""
Monta as páginas dos capítulos a partir das fontes em fontes/cap-NN/.

Uso (na raiz do repositório):
    python ferramentas/montar.py

Cada capítulo tem:
  fontes/cap-NN/capitulo.json   id, rótulo, título, descrição e "scripts" (ferramenta do manual; padrão: diagnostico.js)
  fontes/cap-NN/NN-*.html       um arquivo por módulo, em ordem; cada um começa com
                                <section class="modulo" id="m-..." data-n data-titulo data-tipo data-paginas data-grupo data-desc>
O script injeta o cabeçalho de cada módulo (a partir dos atributos) e grava capitulos/cap-NN.html.
Depois confere: ids únicos, âncoras internas válidas, um gabarito por questão, classificadores coerentes.
"""
import html
import json
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FONTES = RAIZ / "fontes"
SAIDA = RAIZ / "capitulos"

MODELO = """<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{titulo_aba}</title>
<meta name="description" content="{descricao}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/guia.css?v={versao}">
</head>
<body data-cap="{cap}">
<header class="topo">
  <button type="button" class="topo-btn topo-btn-mods" id="bt-mods" aria-label="Abrir a lista de módulos">☰ Módulos</button>
  <a class="topo-marca" href="../index.html"><i></i>Estratégia Competitiva</a>
  <span class="topo-cap">{rotulo}<span id="topo-cap-mod"></span></span>
  <span class="topo-esp"></span>
  <span class="topo-prog"><span data-prog-txt></span><span class="barra"><span data-prog-barra></span></span></span>
  <div class="menu-dados">
    <button type="button" class="topo-btn" id="bt-dados" aria-haspopup="true" aria-expanded="false">Meus dados ▾</button>
    <div class="menu-dados-lista" id="menu-dados-lista" hidden>
      <button type="button" data-acao="exportar">Exportar cópia de segurança<small>Baixa um arquivo com respostas, anotações e diagnósticos.</small></button>
      <label>Importar cópia de segurança<small>Restaura um arquivo exportado antes.</small><input type="file" id="importar-arquivo" accept="application/json,.json" class="sr"></label>
      <button type="button" data-acao="apagar" class="perigo">Apagar tudo deste navegador<small>Remove respostas, anotações e diagnósticos.</small></button>
    </div>
  </div>
</header>
<div class="pagina">
  <nav class="lateral" aria-label="Módulos do capítulo">
    <div class="lateral-tit"><small>{rotulo}</small>{titulo}</div>
    <div id="nav-mods"></div>
  </nav>
  <main class="conteudo" id="conteudo">
    <div class="conteudo-in">
{indice}
{modulos}
    </div>
  </main>
</div>
<script src="../assets/js/guia.js?v={versao}"></script>
{scripts}</body>
</html>
"""

ATRIB = re.compile(r'(data-[a-z-]+|id)="([^"]*)"')


def cabecalho(attrs):
    tipo, pag = attrs.get("data-tipo", ""), attrs.get("data-paginas", "")
    eyebrow = html.escape(tipo) + (" · Livro, " + html.escape(pag) if pag else "")
    return (f'<header class="mod-cab"><div class="mod-n">{html.escape(attrs.get("data-n", ""))}</div><div>'
            f'<span class="mod-eyebrow">{eyebrow}</span><h2>{html.escape(attrs.get("data-titulo", ""))}</h2>'
            f'<p>{html.escape(attrs.get("data-desc", ""))}</p></div></header>')


def montar(pasta):
    meta = json.loads((pasta / "capitulo.json").read_text(encoding="utf-8"))
    arquivos = sorted(p for p in pasta.glob("*.html") if p.name != "00-indice.html")
    indice = (pasta / "00-indice.html").read_text(encoding="utf-8")
    partes = []
    for arq in arquivos:
        txt = arq.read_text(encoding="utf-8").strip()
        m = re.match(r"<section\b([^>]*)>", txt)
        if not m:
            sys.exit(f"ERRO: {arq.name} não começa com <section ...>")
        attrs = dict(ATRIB.findall(m.group(1)))
        partes.append(txt[:m.end()] + "\n" + cabecalho(attrs) + txt[m.end():])
    versao = meta.get("versao", "1")
    pagina = MODELO.format(
        titulo_aba=html.escape(meta["titulo_aba"]), descricao=html.escape(meta["descricao"]), versao=versao,
        cap=meta["id"], rotulo=html.escape(meta["rotulo"]), titulo=html.escape(meta["titulo"]),
        indice=indice, modulos="\n".join(partes),
        scripts="".join(f'<script src="../assets/js/{s}?v={versao}"></script>\n' for s in meta.get("scripts", ["diagnostico.js"])))
    SAIDA.mkdir(exist_ok=True)
    destino = SAIDA / (pasta.name + ".html")
    destino.write_text(pagina, encoding="utf-8")
    return destino, pagina


def conferir(nome, pagina):
    erros = []
    ids = re.findall(r'\bid="([^"]+)"', pagina)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        erros.append(f"ids repetidos: {dup}")
    conj = set(ids)
    for alvo in re.findall(r'href="#([^"]+)"', pagina):
        if alvo not in conj and alvo != "indice":
            erros.append(f"âncora sem alvo: #{alvo}")
    # cada questão com exatamente uma alternativa correta
    for q in re.finditer(r'<div class="quiz" data-id="([^"]+)">(.*?)</ol>', pagina, re.S):
        n = q.group(2).count("data-ok")
        if n != 1:
            erros.append(f"questão {q.group(1)} com {n} alternativas corretas")
    qids = re.findall(r'class="quiz" data-id="([^"]+)"', pagina)
    if len(qids) != len(set(qids)):
        erros.append("data-id de questão repetido")
    # classificadores: cada item com uma categoria existente
    for c in re.finditer(r'<div class="classif" data-id="([^"]+)" data-cats="([^"]+)">(.*?)</div>\s*<!-- /classif -->', pagina, re.S):
        cats = c.group(2).split("|")
        for certo in re.findall(r'data-certo="([^"]+)"', c.group(3)):
            if certo not in cats:
                erros.append(f"classificador {c.group(1)}: '{certo}' não está em {cats}")
    ncls = pagina.count('class="classif"'), pagina.count("<!-- /classif -->")
    if ncls[0] != ncls[1]:
        erros.append(f"classificadores sem o marcador de fim: {ncls}")
    # templates do diagrama e da matriz
    for f in re.findall(r'class="fz[^"]*" data-f="([^"]+)"', pagina):
        if f'data-fz="{f}"' not in pagina:
            erros.append(f"diagrama: falta template para {f}")
    for q in re.findall(r'class="mx-cel[^"]*" data-q="([^"]+)"', pagina):
        if f'data-mx="{q}"' not in pagina:
            erros.append(f"matriz: falta template para {q}")
    # nada de texto original: lembrete de que o guia não traz citações longas entre aspas
    longas = [s for s in re.findall(r"“([^”]{160,})”", pagina)]
    if longas:
        erros.append(f"{len(longas)} trecho(s) longo(s) entre aspas: confira se não é citação do livro")
    nmods = len(re.findall(r'<section class="modulo"', pagina))
    print(f"{nome}: {nmods} módulos, {len(qids)} questões, {ncls[0]} classificadores, {len(pagina)//1024} KB")
    return erros


def main():
    total_erros = 0
    for pasta in sorted(FONTES.glob("cap-*")):
        if not (pasta / "capitulo.json").exists():
            continue
        destino, pagina = montar(pasta)
        erros = conferir(destino.name, pagina)
        for e in erros:
            print("  ERRO:", e)
        total_erros += len(erros)
    print("OK" if not total_erros else f"{total_erros} erro(s)")
    sys.exit(1 if total_erros else 0)


if __name__ == "__main__":
    main()
