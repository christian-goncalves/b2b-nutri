# Evidências do CP-CAT-04

As duas skills editoriais foram revisadas, e a reestruturação passou nas validações locais finais. Esta etapa aguarda aprovação. Christian aprovou o CP-CAT-03 e confirmou os CP-CAT-01 e CP-CAT-02 em 29/11/2026, autorizando exclusivamente o capítulo 4.4 do [plano](../plano-de-acao.md).

Este registro separa revisão de instruções, testes automatizados, ensaio temporário e navegador. Não houve execução das skills para criar ou publicar artigos reais. Nenhum resultado abaixo comprova produção, indexação, tráfego ou validação externa. O CP-06 geral permanece aberto.

## Revisão e arquivos afetados

Foram lidos os dois AGENTS, roteiro, decisões, README da tarefa, escopo, plano integral, evidências anteriores, README editorial e as duas skills. O código atual orientou a conferência. O diagnóstico permaneceu como registro histórico, sem orientar conclusões sobre recursos implementados.

Foram aplicadas `technical-writing`, `skill-creator` e `writing-for-agents`, incluindo suas orientações de formato, fontes e preservação de histórico. A documentação MDX do Next.js instalado, versão 16.4.6, foi consultada. Não houve alteração na aplicação, na interface ou nas dependências.

| Arquivo existente alterado nesta etapa | Resultado |
| --- | --- |
| `.agents/skills/b2b-criar-artigo/SKILL.md` | Consulta ao README e à taxonomia antes do recorte; leitura dos dois estados nas seis categorias; extração pelo parser MDX e execução do validador antes de concluir |
| `.agents/skills/b2b-publicar-artigo/SKILL.md` | Duplicidades nos dois estados, colisões de IDs/slugs/destino, vínculo com produto publicado e cards na categoria e na listagem geral; recuperação individual e bloqueio compartilhado |
| `editorial/README.md` | Fluxo de associação ao produto, exceção limitada ao export, natureza instrucional das skills e comportamento de lote |
| `docs/reestruturacao-categorias-biblioteca-artigos/README.md` | Aprovação do CP-CAT-03, estado atual e índice destas evidências |
| `docs/reestruturacao-categorias-biblioteca-artigos/escopo-aprovado.md` | Estado documental encaminhado ao índice atual, sem mudar decisões de produto |
| `docs/reestruturacao-categorias-biblioteca-artigos/plano-de-acao.md` | Nota que identifica os estados iniciais e propostas como contexto histórico, sem reescrever o plano aprovado |

Os novos arquivos estão limitados a este registro e às evidências `cp-cat-04-*` nesta pasta. O [registro de preservação](cp-cat-04-preservacao.json) enumera seus caminhos.

A criação continua entregando somente um Markdown pendente, com uma categoria e subcategorias oficiais pertencentes a ela. A pasta deve coincidir com `editorial.category`. O export admite somente classificação; ficha técnica, status, checklist, datas, versão e processo continuam excluídos do corpo científico. As regras de fontes e sobreposição temática foram preservadas.

A publicação mantém componente e metadados importados do mesmo arquivo. Exige produto principal existente, publicado e editorialmente defensável, mesmo quando sua categoria difere da categoria do artigo. A afinidade temática exige leitura editorial; o validador verifica existência do produto na seleção publicada.

O fluxo exige validar antes e depois da movimentação: comandos locais, página, cards nas duas listagens, busca, filtros e metadados SEO. O movimento preserva os bytes do Markdown e compara seu hash. Em atualização técnica, `publishedAt`, `reviewedAt` e versão permanecem; `updatedAt` acompanha alterações públicas. Esta revisão de instruções não alterou datas do acervo.

O inventário de lote continua fechado, ordenado lexicograficamente e processado um artigo por vez. A recuperação de uma inclusão nova remove seu cadastro provisório para evitar que o pendente continue aprovado. A atualização recupera a versão publicada anterior à tentativa. Falhas individuais permitem continuar somente após recuperar uma base validável; falhas compartilhadas interrompem os dependentes.

## Comandos e resultados

Os comandos npm foram executados em `web/`; os scripts de evidência e comandos Git, na raiz do checkout existente. Não houve instalação de dependências.

| Comando | Resultado final e saída |
| --- | --- |
| `npm run test:library` | [24 testes aprovados, zero falhas](cp-cat-04-test-library.txt) |
| `npm run typecheck` | [Sem erros TypeScript](cp-cat-04-typecheck.txt) |
| `npm run build` | [Build concluído, 44 páginas estáticas geradas](cp-cat-04-build.txt) |
| `git diff --check` | [Código zero, saída vazia](cp-cat-04-diff-check.txt) |
| `python3 /home/cg/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/b2b-criar-artigo` | [`Skill is valid!`](cp-cat-04-skills.txt) |
| Mesmo validador para `.agents/skills/b2b-publicar-artigo` | [`Skill is valid!`](cp-cat-04-skills.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-ensaio.cjs` | [Parser, classificação, vínculos, movimentos, falhas e SEO isolado aprovados](cp-cat-04-ensaio.txt) |
| `npm run start -- --port 3100` | [Servidor local do build, encerrado após a conferência](cp-cat-04-servidor.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-rotas.cjs` | [75 verificações de rotas, 18 filtros do catálogo, redirecionamentos, amostras e 404](cp-cat-04-rotas.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-listagem.cjs` | [36 cenários, nove ordenações, três percursos por teclado e SSR sem JavaScript](cp-cat-04-listagem.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-subcategorias.cjs` | [21 filtros, 24 cabeçalhos de artigos, 21 produtos e 12 percursos por teclado](cp-cat-04-subcategorias.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-ebooks-filtros.cjs` | [Oito larguras, teclado, wheel e toque CDP](cp-cat-04-ebooks-filtros.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04-botao.cjs` | [Botão de 48 px, foco e navegação por Enter em quatro larguras](cp-cat-04-botao.txt) |

Os cinco scripts de navegador foram reutilizados em cópias dos registros anteriores. Os nomes de saída foram alterados para `cp-cat-04`, preservando o inventário original de slugs como entrada. A cópia da listagem acrescenta assertivas explícitas de `aria-live="polite"` e `aria-atomic="true"`.

Uma tentativa inicial de inventário encontrou `python` ausente; a execução com `python3` concluiu antes das edições. A primeira execução do ensaio falhou numa expectativa do próprio script: comparava o cadastro recuperado à base inicial do lote, ignorando o item já concluído. A [saída da tentativa](cp-cat-04-ensaio-tentativa-01.txt) foi preservada. A versão final compara o estado anterior ao item e injeta a falha no primeiro caminho lexicográfico para demonstrar continuidade no seguinte. A aplicação não foi alterada para corrigir esse teste.

## Ensaio editorial em /tmp

O [script reproduzível](cp-cat-04-ensaio.cjs) compila os módulos atuais em um diretório temporário e usa `evaluateSync` de `@mdx-js/mdx`, com `format: "mdx"`, conforme o padrão dos testes existentes. A classificação é verificada por `validateContentClassification`, sem reimplementar suas regras. Os [resultados estruturados](cp-cat-04-ensaio.json) registram caminhos temporários, hashes e decisões.

O ensaio principal copiou o artigo real de vitamina B1 para uma estrutura temporária com seis categorias em pendentes e publicados. Extraiu o export, confirmou sua correspondência com a pasta e verificou que ele não aparece no HTML renderizado. Moveu a cópia ao nome publicado original e comprovou igualdade dos bytes e da classificação. IDs, slug e datas originais foram mantidos.

Foram rejeitados, antes da movimentação, export ausente, categoria desconhecida, lista vazia, subcategoria repetida, subcategoria de outro pai e divergência entre pasta e metadados. Somente as cópias temporárias receberam essas variantes; o corpo científico permaneceu o mesmo.

A validação de produto usou o cadastro compilado em memória e `getApprovedArticles`, que chama o validador atual. Produto principal vazio, desconhecido ou não publicado foi rejeitado. Para o último caso, um produto com `published: false` existiu somente na lista em memória e ficou fora de `ebooks`. O produto original publicado foi aceito. As alterações em memória foram recuperadas antes do encerramento.

Para o lote, uma segunda cópia de artigo real, sobre investigação da queixa alimentar, forneceu um item independente. Os dois caminhos temporários formaram o inventário fechado e lexicográfico. Um arquivo acrescentado depois ficou fora do processamento. O primeiro item recebeu uma falha injetada após a movimentação: retornou a pendentes com hash preservado, e seu registro JSON temporário foi recuperado. O item seguinte concluiu a movimentação no sandbox.

Uma falha sintática do parser simulou bloqueio compartilhado e interrompeu o processamento antes de tentar itens dependentes. O ensaio removeu seu diretório temporário ao terminar. O cadastro real continuou com oito artigos; nenhum import de cópia foi adicionado ao projeto.

Esse teste executa a mecânica de arquivos, parser e validadores atuais. A recuperação de cadastro foi ensaiada em JSON temporário; não automatiza nem comprova uma edição e reversão reais de `articles.ts` pela skill. Escolha editorial, referências, colisões, SEO textual, revisão científica e recuperação de atualização de artigo já publicado foram revisados nas instruções, sem executar publicação real.

## Matriz final no navegador e nos testes

Foi usado Playwright disponível em `/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright`, com Chrome do ambiente e origem `http://localhost:3100`. O servidor preexistente em 3000 permaneceu preservado. As rotas usam altura de 1000 px; listagem, subcategorias e faixa do catálogo usam 914 px.

| Critério | Evidência executada e resultado |
| --- | --- |
| Caixa, acentos e espaços externos | `magnesio`, `MAGNÉSIO` e `  magnésio  ` retornaram o mesmo artigo nas três larguras |
| Resumo, tags e combinação de palavras | `estoques corporais` encontrou magnésio pelo resumo; `microbiota` encontrou probióticos somente pela tag; `prebioticos microbiota` combinou termos; testes puros também cobrem termos exclusivos |
| Interseção e nenhum resultado | Nutrientes e metabolismo + Minerais + `creatina` produziu zero cards, mantendo os filtros; `magnesio creatina` também ficou vazio |
| Troca e limpeza | Trocar Minerais por Comportamento alimentar limpou a subcategoria incompatível; limpeza geral restaurou oito artigos e “Mais recentes”; limpeza temática manteve seu recorte |
| Ordenações e desempates | As três ordens foram comparadas aos slugs esperados em cada largura; testes puros cobrem datas iguais, título com acento, slug e independência de `updatedAt` |
| Estados vazios e índice | Duas categorias vazias retornaram 200, sem demonstrações; índice manteve seis cards, botão ativo e texto aprovado |
| URLs antigas e individuais | Três origens retornaram 308 com destinos corretos em 200, sem cadeia; oito artigos e sete produtos preservaram slugs; quatro URLs inválidas retornaram 404 |
| SEO e sitemap | HTML local permaneceu com `noindex` e canonical em `http://localhost:3000`, mesmo no servidor 3100; sitemap HTTP local sem URLs; simulações isoladas descritas abaixo |
| Identificação temática | 24 cabeçalhos de artigos e 21 produtos conferidos; cards de artigos nas duas listagens mostram categoria e subcategorias; cards de e-books e de categorias não mostram subcategorias |
| Teclado e contagem | Tab, selects, Space, Enter e retorno foram executados; foco visível, rótulos e contagem com `role="status"`, `aria-live="polite"` e `aria-atomic="true"` conferidos |
| Responsividade | Rotas em 390, 768 e 1440 px sem overflow horizontal global ou erro JavaScript; cenário adicional de nomes longos e múltiplas subcategorias somente no DOM |
| Faixa do catálogo | 320, 390, 425, 768, 1131, 1271, 1440 e 1920 px: linha única, rolagem interna, barra oculta, botões de 32 px e fonte de 11 px; toque CDP em 390 deslocou a faixa em 249 px sem trocar “Todos” |
| Ausência de publicação de teste | Cadastro e diretórios reais preservados; rota de fixture em 404; sitemap simulado sem pendentes ou fixtures; cópias apenas em `/tmp` |

Os registros detalhados são [rotas](cp-cat-04-browser.json), [listagem](cp-cat-04-listagem.json), [subcategorias](cp-cat-04-subcategorias.json), [faixa](cp-cat-04-filter-scroll.json) e [botão](cp-cat-04-botao.json). O contexto sem JavaScript recebeu os oito cards e links no HTML inicial da listagem geral. A interação dos controles exige JavaScript.

O ensaio adicional de SEO usou somente variáveis do processo temporário, recuperadas no `finally`. Os modos local e Preview simulado mantiveram indexação desabilitada e sitemap vazio. O modo Production simulado retornou canonical de produção e 25 URLs, incluindo a listagem geral. Nenhum servidor local teve indexação habilitada; nenhuma variável real ou serviço externo foi alterado.

### Capturas

As imagens com capas foram capturadas após confirmar `complete` e `naturalWidth > 0`. Foram inspecionadas visualmente a listagem móvel e desktop, foco em tablet, cards nas três larguras, índice móvel, produto em tablet e artigo em desktop. As medições automatizadas abrangem as demais rotas e larguras.

| Conteúdo | 390 px | 768 px | 1440 px |
| --- | --- | --- | --- |
| Listagem inicial | [Viewport](cp-cat-04-listagem-390.png) | [Viewport](cp-cat-04-listagem-768.png) | [Viewport](cp-cat-04-listagem-1440.png) |
| Busca e filtros sem resultado | [Viewport](cp-cat-04-sem-resultados-390.png) | [Viewport](cp-cat-04-sem-resultados-768.png) | [Viewport](cp-cat-04-sem-resultados-1440.png) |
| Foco por teclado | [Viewport](cp-cat-04-teclado-390.png) | [Viewport](cp-cat-04-teclado-768.png) | [Viewport](cp-cat-04-teclado-1440.png) |
| Card de Minerais | [Detalhe](cp-cat-04-minerais-card-390.png) | [Detalhe](cp-cat-04-minerais-card-768.png) | [Detalhe](cp-cat-04-minerais-card-1440.png) |
| Índice e seis categorias | [Página](cp-cat-04-biblioteca-390.png) | [Página](cp-cat-04-biblioteca-768.png) | [Página](cp-cat-04-biblioteca-1440.png) |
| Faixa de e-books | [Viewport](cp-cat-04-filtros-390.png) | [768 × 914](cp-cat-04-filtros-768.png) | [Viewport](cp-cat-04-filtros-1440.png) |
| Múltiplos nomes, apenas DOM | [Card](cp-cat-04-multiplas-dom-390.png) | [Card](cp-cat-04-multiplas-dom-768.png) | [Card](cp-cat-04-multiplas-dom-1440.png) |

O script de rotas também gravou páginas completas da categoria de nutrientes, das duas categorias vazias, da listagem, do artigo de magnésio e dos produtos Minerais e O Olhar Comportamental, nas três larguras. Os arquivos têm prefixo `cp-cat-04` e estão enumerados no registro de preservação.

## Integridade e limites

O [inventário Git inicial](cp-cat-04-git-inicial.txt) registra alterações, arquivos novos, exclusões e ausência de staging antes das edições. O [snapshot inicial](cp-cat-04-inicial.json) contém 459 caminhos e 44 ausências preexistentes. A comparação final por SHA-256 está no [registro de preservação](cp-cat-04-preservacao.json).

Esta execução editou somente os seis arquivos existentes listados neste documento. A comparação final detectou edições concorrentes em `docs/analise-diagnostico/captacao-confirmacao-email-entrega-guia.md` e `docs/especificacao-fluxo-guia-email.md`, além do novo `docs/analise-diagnostico/marca-dagua-rastreamento-pdf-guia.md`. Esses arquivos estão fora do escopo e não foram editados ou restaurados por esta execução. Os hashes observados ficam separados no registro de preservação.

Os arquivos da aplicação, os oito Markdown científicos, taxonomia, IDs, slugs, vínculos, versões, datas, capas, amostras e dados comerciais permaneceram iguais ao início. As evidências dos CP-CAT-01, CP-CAT-02 e CP-CAT-03 e o diagnóstico da taxonomia permaneceram intactos. As 44 exclusões preexistentes não foram restauradas.

Não houve criação de artigo, fixture, import ou rota no projeto. Os scripts de evidência são código de teste, sem cadastro de conteúdo. O ensaio não produz texto científico novo. Não houve staging, commit, push, merge, deploy, e-mail, teste de provedor ou alteração externa.

Não foi identificada falha da aplicação que exigisse correção nesta etapa. A validação estrutural das skills comprova formato e frontmatter; o ensaio comprova somente os cenários descritos, sem executar autonomamente o fluxo completo de publicação. O acervo real atual tem uma subcategoria por conteúdo; múltiplas subcategorias foram cobertas em testes puros e DOM temporário.

Os critérios locais do capítulo 4.4 e da matriz final foram atendidos dentro desses limites. A aprovação do CP-CAT-04 continua pendente; o CP-06 geral e qualquer validação externa permanecem separados.

STATUS: AGUARDANDO APROVAÇÃO DO CP-CAT-04
