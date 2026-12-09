# Guia "Estratégia Competitiva": guia para sessões do Claude

Guia interativo de apoio à leitura de *Competitive Strategy* (Porter, 1980), para **uso pessoal** do professor. É um hub do livro: os capítulos 1 a 5 estão prontos e os demais aparecem como "Em breve". Não há login nem planilha: tudo fica no `localStorage` do navegador, com exportação e importação em JSON.

O formato (site estático, um módulo por vez, mapa de aprendizagem, identidade azul e amarela com Fraunces e Inter, testes por CDP no Edge headless) veio do portal "O que é estratégia?" (`...\ESTRATÉGIA\PORTER - WHAT IS STRATEGY`). Os dois projetos são independentes: **não altere nada lá a partir daqui.**

## Onde está cada coisa

| Item | Local |
|---|---|
| Repositório local | `...\Documentos\ESTRATÉGIA\PORTER - COMPETITIVE STRATEGY` (git, branch `main`) |
| GitHub | https://github.com/marcelcolling/estrategia-competitiva (público) |
| Site (GitHub Pages) | https://marcelcolling.github.io/estrategia-competitiva/ (a cada commit na `main`, a Action `.github/workflows/publicar.yml` roda o `montar.py` e publica em 1 a 2 min; se a validação falhar, nada é publicado) |
| PDF do livro | `...\Documentos\ESTRATÉGIA\01 PORTER - COMPETITIVE STRATEGY.pdf` (pasta acima). **Nunca publicar nem linkar.** É digitalizado (sem texto): a página do PDF é a do livro + 29 (cap. 1 = pp. 3–33; cap. 2 = pp. 34–46; cap. 3 = pp. 47–74; cap. 4 = pp. 75–87; cap. 5 = pp. 88–107). Para conferir um trecho, renderize a página com `pymupdf` numa pasta temporária |

## Decisões do professor (não reverter sem perguntar)

- **Não reproduzir o texto original nem traduzir o capítulo.** Tudo é explicação em palavras nossas, com a página do livro. Nada de citações longas (o `montar.py` acusa trechos longos entre aspas).
- **Nunca escrever o texto original em inglês nas mensagens do Claude.**
- **Integridade:** o que é de Porter fica marcado como Porter e não é "corrigido" em silêncio. Atualizações e exemplos ficam sempre separados por selos:
  - `selo-porter` (Porter, 1980)
  - `selo-atual` (Atualização, sempre com a fonte)
  - `selo-exemplo` (Exemplo atual)
  - `selo-nota` (Nota do guia)

  Inconsistências do próprio texto são apontadas numa nota, por exemplo "seis ou sete fontes de barreiras" (p. 7), a frase da estocagem invertida (p. 28) e as "sete ou oito" funções dos anúncios (cap. 4, pp. 76–79).
- **Exemplos:** uma mistura de brasileiros e globais, de vários portes. Não extrapolar para domínios fora do capítulo nem contraditórios. Empresas pequenas e médias dos casos são fictícias. Para empresas reais, só fatos públicos de nível setorial, sem avaliar empresa nem recomendar investimento. Datas e normas precisam ser exatas: na dúvida, escreva de forma mais genérica.
- **Uso pessoal:** dados só no navegador (`ec_v1::`); menu "Meus dados" com exportar, importar e apagar.
- **Um módulo por vez**, com índice de cartões, "Anterior / Índice / Próximo" e "Marcar módulo como concluído".
- **Manual de aplicação** (um por capítulo), com várias análises salvas, exemplo da padaria e relatório para imprimir, baixar (.md) ou copiar:
  - cap. 1: diagnóstico das cinco forças em 12 passos;
  - cap. 2: escolha da estratégia genérica em 10 passos, que importa a indústria e as forças de um diagnóstico do cap. 1;
  - cap. 3: análise de um concorrente em 11 passos (uma análise por concorrente), com a matriz da Figura 3-3 e o perfil de resposta; importa a empresa, a indústria e a estratégia de uma análise do cap. 2. No exemplo, a padaria analisa a seção de padaria do Supermercado Central.
  - cap. 4: leitura dos sinais de um concorrente em 9 passos (linha de base, história, registro, credibilidade, intenção, mapa crível × agressivo, resposta, rotina, relatório); importa a linha de base de uma análise do cap. 3. Leia os sinais, nunca os use para combinar algo com rivais (módulo 9, direito da concorrência).
  - cap. 5: plano de uma jogada competitiva em 9 passos (ponto de partida, instabilidade da indústria, jogadas em estudo, demora da retaliação, dureza da retaliação, mapa demora × dureza, compromisso, comunicação e defesa, relatório); importa o ponto de partida de uma leitura do cap. 4. "Cooperativo" no capítulo é decisão de cada empresa sozinha, nunca acordo com rivais: o guia repete isso em notas e no passo de limites legais.
- **Casos:** os mesmos seis casos atravessam os capítulos (padaria Bom Grão, Prisma Contabilidade, Vértice Saúde, Plastisul, soja, aviação doméstica). Mantenha-os coerentes entre capítulos.

## Arquitetura (site estático, sem build de JS)

```
index.html                 hub: hero com progresso, "Como usar", trilha dos 16 capítulos (Partes I–III), "Sobre o livro"
capitulos/cap-NN.html      GERADO por ferramentas/montar.py (não editar à mão)
fontes/cap-NN/             capitulo.json + 00-indice.html + NN-nome.html (um arquivo por módulo)
assets/css/guia.css        identidade e todos os componentes
assets/js/guia.js          window.EC: armazenamento, Meus dados, navegação, quiz, classificador, mapa, widgets, filtros, glossário, hub
assets/js/diagnostico.js   window.DIAG: manual do cap. 1 (determinantes por força, passos, relatório)
assets/js/estrategia.js    window.ESTR: manual do cap. 2 (alvo, vantagens, requisitos, meio-termo, defesas, riscos, plano, relatório)
assets/js/concorrentes.js  window.CONC: manual do cap. 3 (metas, hipóteses, história, estratégia, capacidades, ofensiva, matriz defensiva, campo de batalha, inteligência, relatório)
assets/js/sinais.js        window.SIN: manual do cap. 4 (linha de base, história, registro de sinais, credibilidade, agressividade, mapa, resposta, rotina, relatório)
assets/js/movimentos.js    window.MOV: manual do cap. 5 (ponto de partida, instabilidade, jogadas, demora, dureza, mapa, compromisso, comunicação, relatório)
ferramentas/montar.py      monta e valida (ids únicos, âncoras, 1 data-ok por quiz, categorias, templates, citações longas)
ferramentas/verificar.py   66 testes funcionais (21 do cap. 1, 11 de cada um dos caps. 2, 3 e 4, 12 do cap. 5) + capturas (1366px e 520px) no Edge headless via CDP
publicar.ps1               cria o repositório e ativa o Pages (uso único, já feito)
.github/workflows/publicar.yml  monta (montar.py), guarda capitulos/ montados no repo e publica no Pages
```

Chaves no `localStorage`:

- `ec_v1::cap01` guarda `{quiz, classif, mapa, mapaNota, notas, feitos, refl, vistos}`.
- `ec_v1::cap02` guarda o mesmo formato para o capítulo 2.
- `ec_v1::diagnosticos` guarda `{atual, lista:[{id,nome,criado,atualizado,dados}]}` (manual do cap. 1).
- `ec_v1::estrategias` guarda o mesmo formato para o manual do cap. 2.
- `ec_v1::cap03` guarda o estado do capítulo 3; `ec_v1::concorrentes`, as análises do manual do cap. 3 (mesmo formato; `dados.def.linhas` é a lista de eventos da matriz defensiva).
- `ec_v1::cap04` guarda o estado do capítulo 4; `ec_v1::sinais`, as leituras do manual do cap. 4 (mesmo formato; `dados.sinais` é a lista de sinais e `dados.sel` o sinal aberto).
- `ec_v1::cap05` guarda o estado do capítulo 5; `ec_v1::movimentos`, os planos do manual do cap. 5 (mesmo formato; `dados.jogadas` é a lista de jogadas, `dados.sel` a jogada aberta e `dados.mapa.escolhida` o índice da jogada escolhida).

**Não renomeie ids** de questões, classificadores, reflexões, determinantes ou itens do manual do cap. 2: isso apaga respostas já salvas.

## Receitas

**Módulo novo ou editado.**

1. Cada arquivo de `fontes/cap-NN/` começa com `<section class="modulo" id="m-..." data-n data-titulo data-tipo data-paginas data-grupo data-desc>`. O cabeçalho, a lateral, os cartões e a navegação saem desses atributos.
2. Rode `python ferramentas/montar.py`.

**Componentes** (veja exemplos em `fontes/cap-01/`):

- Questão: `.quiz[data-id]` com um único `li[data-ok]` e uma explicação `.q-exp`.
- Classificador: `.classif[data-id][data-cats="A|B"]` com itens `.cl-item[data-certo]`, terminando no marcador `<!-- /classif -->`.
- Reflexão: `textarea[data-refl]`.
- Diagrama: `.fz[data-f]` mais `template[data-fz]`.
- Matriz: `.mx-cel[data-q]` mais `template[data-mx]`.
- Simuladores: `[data-widget=custofixo|etanol|dissuasor|piso|premio|crescimento|retaliacao|credibilidade|cruzado]`. Decisão do professor: todo simulador é **guiado**, nunca só sliders. Ordem:
  1. `.w-cena`: cartões `.wc` com a situação concreta (caso fictício, valores em R$) e a pergunta (`.wc.pergunta`);
  2. `.w-cenarios`: botões `.w-cen[data-set='{"nome":valor}'][data-txt]`, que posicionam os controles e explicam o resultado em `p.w-cen-txt[data-out=cen][hidden]`. **O texto de cada cenário precisa bater com os números calculados**;
  3. `.widget`: controles com `<small>` explicando cada um e o resultado em frases (`.w-rot`, `.w-frase`, `.veredito`);
  4. `details.w-conta`: a conta passo a passo com os valores do momento;
  5. `.w-licao`: o que isso mostra, com a página de Porter.
- Dica em termo: `<span class="dica" tabindex="0" data-dica="...">termo</span>` (aparece ao passar o mouse, focar ou tocar).
- Explorador com botões: `.forcas-bloco` com `.fz.fz-pol[data-f]` e `template[data-fz]` (o template pode conter SVG, como a curva em U `.curva-u` do cap. 2).

**Capítulo novo.**

1. Crie `fontes/cap-NN/` com `capitulo.json` (`id` = `capNN`) e os módulos. Em `capitulo.json`, `"scripts"` lista os JS extras do capítulo (padrão: `["diagnostico.js"]`; o cap. 2 usa `["estrategia.js"]`; o cap. 3, `["concorrentes.js"]`; o cap. 4, `["sinais.js"]`; o cap. 5, `["movimentos.js"]`).
2. Rode o `montar.py`.
3. No `index.html`, troque o cartão "Em breve" por um link e acrescente `data-hub-cap="capNN" data-total="<nº de módulos>"`.
4. O manual do capítulo fica no módulo `m-manual` (o modo de impressão depende desse id): `<div id="diag">` no cap. 1, `<div id="estrat">` no cap. 2, `<div id="concorr">` no cap. 3, `<div id="sinais">` no cap. 4, `<div id="movim">` no cap. 5. Um manual novo precisa entrar também na regra de impressão do `guia.css` (`#m-manual > *:not(#diag):not(#estrat):not(#concorr):not(#sinais):not(#movim)`).
5. No hub, acrescente o progresso do capítulo no cartão do topo (o bloco `data-hub-cap="cap01"` precisa continuar sendo o primeiro, porque um teste depende disso).
6. Acrescente testes e capturas do capítulo no `verificar.py`.

**Mudou CSS ou JS:** suba `versao` em **todos** os `capitulo.json` e o `?v=` do `index.html` (hoje: 6), para não servir cache velho. Os capítulos compartilham `guia.css` e `guia.js`.

## Como validar

```
python ferramentas/montar.py                  # precisa terminar em "OK"
python ferramentas/verificar.py               # 66 testes; precisa terminar em "FALHAS: 0"
python ferramentas/verificar.py capturas      # + capturas em ./capturas (fora do git); demora mais de 10 min
python ferramentas/verificar.py so-capturas   # só as capturas
```

O `verificar.py` sobe um `http.server` na porta 8775 (os arquivos chegam ao Edge pelo CDP, veja Armadilhas) e o Edge com depuração na porta 9343, e encerra só os processos que ele mesmo abriu. **Não encerre todos os processos do Edge**, porque isso fecharia o navegador do professor. Se uma execução for interrompida, encerre só os processos cujo comando contém `ec-cdp-` (o perfil temporário do teste).

## Armadilhas

- O `.gitignore` exclui `*.pdf`. Confira com `git status` antes de cada commit que nenhum PDF entrou.
- No exemplo da padaria (`exemplo()` em `diagnostico.js`), os itens marcados devem ser coerentes com o texto do caso no módulo 12. A leitura sugerida é a média dos itens; a classificação final é do usuário.
- Grades com rótulos (`.matriz`) usam linha e coluna explícitas em cada elemento. O posicionamento automático desalinhava os rótulos.
- Os botões do explorador de políticas usam `fz fz-pol`, não `filtro`, que tem outro comportamento.
- A pasta fica no OneDrive. O primeiro acesso a um arquivo recém-gravado (por exemplo, o `cap-01.html` logo depois do `montar.py`) pode levar cerca de 20 s. Por isso:
  - o `verificar.py` aquece o servidor antes de abrir o navegador;
  - a página só conta como pronta quando o guia termina de montá-la e grava o atributo `data-ec-pronto` em `<html>`.

  Não troque essa espera pelo evento `load`. Se uma página ficar presa em "loading", o `abrir()` espera 40 s, mostra os recursos baixados e o tamanho do HTML recebido, e tenta de novo uma vez.
- O `http.server` parava de enviar o HTML num múltiplo de 64 KB (o cap. 1 chegava com ~192 KB dos 245 KB, sempre no mesmo ponto), mesmo servindo de uma cópia fora do OneDrive. Por isso o `verificar.py` copia `index.html`, `capitulos/` e `assets/` para uma pasta temporária (`ec-site-*`) e **entrega os arquivos ao Edge pelo CDP** (`Fetch.enable` + `Fetch.fulfillRequest`, em `WS._servir`), sem passar pelo socket do servidor. Não volte a depender do `http.server` para entregar as páginas nem a servir a partir da raiz do projeto.
- **Questões:** varie a posição da alternativa certa (hoje está distribuída entre A, B e C). O estado salvo guarda a posição escolhida: depois de publicado, reordenar alternativas de uma questão já existente bagunça as respostas salvas.
