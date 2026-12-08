# Estratégia Competitiva: guia interativo de leitura

Guia de apoio à leitura de *Competitive Strategy* (Michael E. Porter, 1980), começando pelo capítulo 1, "A análise estrutural das indústrias".

**Site:** https://marcelcolling.github.io/estrategia-competitiva/

## O que o guia tem

- Explicações dos conceitos do capítulo, em linguagem própria e com a página do livro de cada tema.
- Exemplos atuais, brasileiros e globais, de empresas de portes e segmentos diferentes.
- Atualizações dos conceitos, como a revisão de 2008 do próprio Porter, efeitos de rede e plataformas, e produtos conectados.
- Questões, classificadores, simuladores e um mapa de aprendizagem.
- Um manual de aplicação: o diagnóstico das cinco forças passo a passo para uma empresa real, com relatório para imprimir, baixar (.md) ou copiar.

Cada trecho traz um selo de origem: **Porter, 1980**, **Atualização** (com a fonte), **Exemplo atual** ou **Nota do guia**.

O guia **não reproduz nem traduz o livro**. Para ler Porter, use o livro.

## Seus dados

O guia é de uso pessoal. Respostas, anotações e diagnósticos ficam só no armazenamento deste navegador. Pelo menu **Meus dados**, na barra superior, você pode exportar uma cópia de segurança (.json), importá-la em outro computador ou apagar tudo.

## Estrutura

```
index.html                 página inicial (trilha dos capítulos)
capitulos/cap-01.html      GERADO por ferramentas/montar.py (não editar à mão)
fontes/cap-01/             módulos do capítulo (um arquivo por módulo) + capitulo.json
assets/css/guia.css        identidade visual
assets/js/guia.js          navegação, atividades, progresso, Meus dados
assets/js/diagnostico.js   manual de aplicação (diagnóstico das cinco forças)
ferramentas/montar.py      monta o capítulo e confere links, questões e citações
ferramentas/verificar.py   testes no navegador (Edge headless) e capturas de tela
publicar.ps1               cria o repositório e ativa o GitHub Pages
```

Para regerar o capítulo e testar:

```
python ferramentas/montar.py
python ferramentas/verificar.py            # testes
python ferramentas/verificar.py capturas   # testes + capturas em ./capturas
```
