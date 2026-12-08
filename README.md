# Estratégia Competitiva: guia interativo de leitura

Guia de apoio à leitura de *Competitive Strategy* (Michael E. Porter, 1980), capítulo por capítulo. Disponíveis: capítulo 1, "A análise estrutural das indústrias"; capítulo 2, "Estratégias competitivas genéricas"; e capítulo 3, "Uma estrutura para a análise da concorrência".

**Site:** https://marcelcolling.github.io/estrategia-competitiva/

## O que o guia tem

- Explicações dos conceitos de cada capítulo, em linguagem própria e com a página do livro de cada tema.
- Exemplos atuais, brasileiros e globais, de empresas de portes e segmentos diferentes.
- Atualizações dos conceitos: no capítulo 1, a revisão de 2008 do próprio Porter, efeitos de rede e plataformas e produtos conectados; no capítulo 2, os livros e artigos de Porter de 1985, 1996 e 2001 e o debate sobre combinar custo e diferenciação; no capítulo 3, os concorrentes "bons" (Porter, 1985), a pesquisa sobre pontos cegos e rivalidade e os limites legais da inteligência competitiva no Brasil.
- Questões, classificadores, simuladores e um mapa de aprendizagem.
- Um manual de aplicação por capítulo, com relatório para imprimir, baixar (.md) ou copiar: no capítulo 1, o diagnóstico das cinco forças; no capítulo 2, a escolha da estratégia genérica, que pode importar as forças do diagnóstico do capítulo 1; no capítulo 3, a análise de um concorrente até o perfil de resposta e o campo de batalha.

Cada trecho traz um selo de origem: **Porter, 1980**, **Atualização** (com a fonte), **Exemplo atual** ou **Nota do guia**.

O guia **não reproduz nem traduz o livro**. Para ler Porter, use o livro.

## Seus dados

O guia é de uso pessoal. Respostas, anotações, diagnósticos e análises de estratégia e de concorrentes ficam só no armazenamento deste navegador. Pelo menu **Meus dados**, na barra superior, você pode exportar uma cópia de segurança (.json), importá-la em outro computador ou apagar tudo.

## Estrutura

```
index.html                 página inicial (trilha dos capítulos)
capitulos/cap-NN.html      GERADOS por ferramentas/montar.py (não editar à mão)
fontes/cap-NN/             módulos de cada capítulo (um arquivo por módulo) + capitulo.json
assets/css/guia.css        identidade visual
assets/js/guia.js          navegação, atividades, progresso, Meus dados
assets/js/diagnostico.js   manual do capítulo 1 (diagnóstico das cinco forças)
assets/js/estrategia.js    manual do capítulo 2 (escolha da estratégia genérica)
assets/js/concorrentes.js  manual do capítulo 3 (análise de um concorrente)
ferramentas/montar.py      monta os capítulos e confere links, questões e citações
ferramentas/verificar.py   testes no navegador (Edge headless) e capturas de tela
publicar.ps1               cria o repositório e ativa o GitHub Pages
.github/workflows/publicar.yml  monta os capítulos e publica no Pages a cada commit
```

Para regerar os capítulos e testar:

```
python ferramentas/montar.py
python ferramentas/verificar.py            # testes
python ferramentas/verificar.py capturas   # testes + capturas em ./capturas
```
