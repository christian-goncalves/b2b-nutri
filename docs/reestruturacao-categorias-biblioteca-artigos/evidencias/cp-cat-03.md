# Evidências do CP-CAT-03

A listagem geral, busca, filtros combinados e ordenação estão implementados e validados no checkout local. Christian aprovou o CP-CAT-02 e autorizou o CP-CAT-03 nesta conversa em 29/11/2026. Este registro cobre o capítulo 4.3 e as regras do capítulo 3.3 do [plano](../plano-de-acao.md); a etapa aguarda aprovação.

Foram conferidos os dois AGENTS, roteiro, decisões, escopo, plano, referência editorial e evidências anteriores. O código atual orientou a implementação. Foram aplicadas as skills `landing-page-design` e `technical-writing`, os estilos e tokens existentes e a documentação local do Next.js 16.4.6 sobre componentes servidor/cliente, metadados e sitemap. Não houve instalação de dependências.

## Implementação e arquivos

| Arquivo | Resultado desta etapa |
| --- | --- |
| `web/app/biblioteca/artigos/page.tsx`, novo | Rota estática com todos os artigos aprovados, breadcrumb, metadados e dados de apresentação serializáveis |
| `web/lib/library-browser.ts`, novo | Projeção explícita dos dados, busca normalizada, interseção dos filtros, opções por categoria, limpeza de subcategoria incompatível e comparadores pt-BR |
| `web/components/library-article-browser.tsx` | Modo geral com busca, categoria, subcategoria e três ordenações; modo temático com categoria fixa e filtro de subcategoria; contagem acessível e estado vazio |
| `web/app/biblioteca/[slug]/page.tsx` | Reutilização da projeção serializável compartilhada |
| `web/app/biblioteca/page.tsx` | Link ativo “Visualizar todos os artigos” e texto “Ou pesquise por categoria”, preservando os seis cards |
| `web/app/sitemap.ts` | Inclusão da listagem geral quando a indexação de produção estiver habilitada |
| `web/app/globals.css` | Organização responsiva dos novos controles; botão geral de 48 px com regra restrita ao seu contêiner |
| `web/tests/library.test.cjs`, `web/tests/run-library.cjs` | Nove testes adicionais de apresentação, busca, filtros e ordenação; expectativa de sitemap adequada à rota; módulo novo incluído na compilação temporária |
| `web/next-env.d.ts` | Atualização automática do build para os tipos em `.next/types`, sem edição manual |
| `editorial/README.md`, `docs/reestruturacao-categorias-biblioteca-artigos/README.md` | Descrição atual da navegação, índice das evidências e registro da aprovação anterior |
| `evidencias/cp-cat-03-*` e este documento | Inventário, preservação, scripts, saídas, medições e capturas |

O card e o tipo de apresentação introduzidos no CP-CAT-02 foram reutilizados sem alteração. Os componentes MDX, referências científicas e vínculos comerciais continuam no servidor. A projeção contém somente ID, slug, título, resumo, categoria, subcategorias, tags, `publishedAt` e `updatedAt`, com cópias das listas. A renderização inicial já inclui os cards e links.

A busca ignora caixa e acentos e exige todos os termos, em qualquer combinação de título, resumo e tags do mesmo artigo. Categoria, subcategoria e busca combinam por interseção. As seis categorias permanecem disponíveis, inclusive as vazias. As subcategorias dependem da categoria e dos artigos disponíveis, sem depender do texto buscado. Sem categoria escolhida, o controle de subcategoria fica desabilitado. A troca de categoria limpa uma subcategoria incompatível.

“Mais recentes” usa `publishedAt` decrescente, com desempate por título e slug. “Título A-Z” compara título e slug; “Categoria” compara nome da categoria, título e slug, usando pt-BR. As páginas temáticas reutilizam o comparador inicial de publicação, mantêm a categoria fixa e continuam oferecendo somente o filtro de subcategoria. A limpeza geral restaura busca vazia, categorias gerais e “Mais recentes”; a limpeza temática preserva seu recorte.

## Preservação

O [estado Git inicial](cp-cat-03-git-inicial.txt) registra as alterações sem commit e exclusões anteriores. O [registro de preservação](cp-cat-03-preservacao.json) compara SHA-256 com o início desta execução: dez arquivos existentes mudaram, incluindo os dois READMEs e o arquivo automático do Next.js. Outros 388 caminhos iniciais permaneceram iguais, incluindo as 44 ausências preexistentes. A comparação final detectou uma edição concorrente em `docs/analise-diagnostico/captacao-confirmacao-email-entrega-guia.md`, fora desta etapa. Esta execução não editou nem restaurou esse arquivo; os hashes inicial e final observados estão registrados separadamente.

Os oito Markdown publicados, os cadastros de artigos e e-books, a taxonomia, as capas, amostras e dados comerciais foram preservados. Nenhum artigo ou produto foi criado. Corpos científicos, referências, IDs, slugs, vínculos, datas e versões permaneceram iguais ao início. O `updatedAt` dos artigos continua em `2026-11-28`, registrado pela integração da classificação no CP-CAT-01; a criação da listagem não registra revisão científica nem altera esse metadado.

Os diagnósticos e todos os registros do CP-CAT-01 e CP-CAT-02 permaneceram intactos. As skills editoriais continuam reservadas à conferência do CP-CAT-04. Não houve staging, commit, push, merge, deploy, envio de e-mail ou alteração de serviço externo.

## Comandos e resultados

Os comandos npm foram executados em `web/`; os scripts de navegador e Git, na raiz. As saídas abaixo registram os resultados finais.

| Comando | Resultado |
| --- | --- |
| `npm run test:library` | [24 testes aprovados, zero falhas](cp-cat-03-test-library.txt) |
| `npm run typecheck` | [Sem erros TypeScript](cp-cat-03-typecheck.txt) |
| `npm run build` | [Build concluído, 44 páginas estáticas geradas; `/biblioteca/artigos` estática](cp-cat-03-build.txt) |
| `git diff --check` | Código zero; [saída vazia](cp-cat-03-diff-check.txt) |
| `npm run start -- --port 3100` | Servidor de build local usado para o navegador, encerrado ao concluir a conferência |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-03-rotas.cjs` | [75 verificações de rotas nas três larguras e conferências de HTTP](cp-cat-03-rotas.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-03-listagem.cjs` | [36 cenários de busca/filtros, nove conferências de ordenação, três percursos por teclado e SSR sem JavaScript](cp-cat-03-listagem.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-03-ebooks-filtros.cjs` | [Faixa de e-books em oito larguras, teclado e toque](cp-cat-03-ebooks-filtros.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-03-botao.cjs` | [Botão geral em 320, 390, 768 e 1440 px: 48 px de altura, foco e navegação por Enter](cp-cat-03-botao.txt) |

Os testes puros incluem dados temporários dentro do arquivo de teste, sem cadastro editorial: termos exclusivos do resumo ou das tags, palavras combinadas, acentos, datas de publicação iguais e diferentes, `updatedAt` sem influência na ordem, desempate por título/slug, categorias distintas, listas vazias e ausência de mutação dos dados de entrada. A projeção é comparada a uma lista explícita de campos e a um round-trip JSON.

O teste de sitemap simula `VERCEL_ENV=production` somente no processo de teste e restaura o valor ao terminar. Foram conferidas 25 URLs, incluindo a listagem geral, as seis categorias e os oito artigos, sem fixtures, pendentes ou slugs antigos. Nenhuma variável real foi alterada. O sitemap HTTP local continuou vazio e as páginas com `noindex`.

Uma tentativa inicial de editar os testes usou um caminho relativo duplicado a partir de `web/` e retornou `FileNotFoundError`. O caminho foi corrigido antes da edição. A primeira execução ainda usou a expectativa anterior do sitemap; a suíte final acima já exige a inclusão da listagem geral e contém os nove testes novos.

## Navegador e rotas

A conferência usou Playwright disponível em `/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright`, Chrome do ambiente e origem `http://localhost:3100`. O servidor existente em `localhost:3000` foi preservado. O [registro de rotas](cp-cat-03-browser.json) contém as medições em 390, 768 e 1440 px, com altura de 1000 px. O [registro da listagem](cp-cat-03-listagem.json) usa as mesmas larguras, com altura de 914 px.

Home, catálogo, índice da biblioteca, listagem geral, sete produtos, oito artigos e seis categorias retornaram 200 nas três larguras, sem overflow horizontal global ou erro JavaScript. A listagem geral convive com `/biblioteca/artigos/[slug]`; todos os slugs individuais continuaram funcionando. Slugs inexistentes e `/biblioteca/artigos/library-article-fake` retornaram 404. Nenhum texto visível apresentou export editorial ou a demonstração de ferritina.

A navegação percorreu índice, botão geral, listagem, controles, artigo individual e retorno. Os cards mantiveram categoria, subcategorias e links para os slugs originais. Cards de e-books e de categorias continuaram sem subcategorias. Os dois temas sem acervo retornaram 200 com zero artigos e estado vazio real. As três origens antigas continuaram com 308 para destinos novos em 200, sem cadeia ou loop. As sete rotas de amostra retornaram 200.

Os cenários principais foram reproduzidos em todas as três larguras:

- `magnesio`, `MAGNÉSIO` e espaços externos mostraram o mesmo artigo de magnésio; `estoques corporais` também o encontrou pelo resumo.
- `microbiota` encontrou o artigo de probióticos somente pela tag, com ausência do termo em título e resumo. `prebioticos microbiota` combinou termos no mesmo artigo.
- `magnesio creatina` não encontrou resultado. Categoria Nutrientes e metabolismo, subcategoria Minerais e busca `creatina` mantiveram os filtros e mostraram zero artigos, sem vazamento.
- Após selecionar Minerais, trocar para Comportamento alimentar limpou a subcategoria e removeu Minerais das opções, preservando a busca digitada.
- As seis categorias gerais foram selecionadas, com resultados 2, 2, 2, 2, 0 e 0. A limpeza restaurou os oito artigos, busca vazia, subcategoria desabilitada e “Mais recentes”.
- As três ordenações foram comparadas à sequência completa esperada de slugs. O artigo de probióticos, publicado em 20/11/2026, iniciou “Mais recentes”; o de vitamina B1, publicado em 18/11/2026, ficou por último.

A conferência por teclado digitou a busca, percorreu categoria, subcategoria, ordenação e limpeza com Tab, alterou selects com Home/End/ArrowDown e limpou com Space. Foram medidos foco e indicador visual nos cinco controles. Enter abriu o artigo individual e permitiu retorno à listagem. A contagem mantém `role="status"`, `aria-live="polite"` e `aria-atomic="true"`. A página temática continuou sem seletor de categoria ou busca e preservou seu recorte ao filtrar e limpar.

O contexto adicional com JavaScript desabilitado recebeu 200 e oito cards com links na listagem geral, já em ordem de publicação. Os controles interativos dependem de JavaScript. O canonical da rota geral permaneceu `http://localhost:3000/biblioteca/artigos`, conforme o origin local do código, mesmo com o servidor de teste na porta 3100.

### Inspeção visual e faixa de e-books

Foram inspecionadas as capturas da listagem em 390, 768 e 1440 px, os filtros sem resultado e o foco por teclado. Na inspeção do índice, a classe compartilhada `btn--lg` ainda produzia 40 px. Foi acrescentada uma regra restrita ao botão geral para usar `--control-lg`, com 48 px, sem alterar os outros botões. O build foi refeito e a conferência específica confirmou altura, foco, Enter, seis cards e ausência de overflow em 320, 390, 768 e 1440 px. As capturas do índice foram atualizadas após esse ajuste.

O [registro da faixa de e-books](cp-cat-03-filter-scroll.json) cobre 320, 390, 425, 768, 1131, 1271, 1440 e 1920 px, sempre com altura de 914 px. Os sete filtros mantiveram linha única, 32 px de altura, fonte de 11 px, barra visual oculta e rolagem horizontal restrita à faixa. Tab revelou os filtros fora da área inicial, Space selecionou categoria vazia e restaurou “Todos”, e wheel deslocou a faixa. O gesto de toque CDP em 390 px moveu a faixa em 239 px sem trocar a seleção ou produzir overflow global.

| Captura | 390 px | 768 px | 1440 px |
| --- | --- | --- | --- |
| Índice com botão ativo e seis categorias | [Página](cp-cat-03-biblioteca-390.png) | [Página](cp-cat-03-biblioteca-768.png) | [Página](cp-cat-03-biblioteca-1440.png) |
| Listagem inicial, altura de 914 px | [Viewport](cp-cat-03-listagem-390.png) | [Viewport](cp-cat-03-listagem-768.png) | [Viewport](cp-cat-03-listagem-1440.png) |
| Busca e filtros sem resultado | [Viewport](cp-cat-03-sem-resultados-390.png) | [Viewport](cp-cat-03-sem-resultados-768.png) | [Viewport](cp-cat-03-sem-resultados-1440.png) |
| Foco por teclado nos controles | [Viewport](cp-cat-03-teclado-390.png) | [Viewport](cp-cat-03-teclado-768.png) | [Viewport](cp-cat-03-teclado-1440.png) |
| Faixa de filtros de e-books | [Viewport](cp-cat-03-filtros-390.png) | [768 × 914](cp-cat-03-filtros-768.png) | [Viewport](cp-cat-03-filtros-1440.png) |

O script de rotas também mantém capturas de página inteira da listagem, do artigo de magnésio, de produtos e das categorias vazias. As páginas com imagens foram capturadas após confirmação de carregamento das capas.

## Limites e pendências

Não há impedimento técnico identificado para concluir o CP-CAT-03 local. A busca consulta título, resumo e tags, sem índice do corpo científico completo. Os filtros ficam no estado do componente e não são compartilhados por URL. O acervo atual permite testar as três datas de publicação; os demais cenários de empate e múltiplas subcategorias são cobertos pelos testes locais, sem publicar conteúdo de teste.

A conferência final das skills e o ensaio editorial em cópia temporária continuam reservados ao CP-CAT-04. As aprovações anteriores não foram reabertas. Os resultados locais não comprovam deploy, indexação, tráfego ou validação em serviços externos.

STATUS: AGUARDANDO APROVAÇÃO DO CP-CAT-03
