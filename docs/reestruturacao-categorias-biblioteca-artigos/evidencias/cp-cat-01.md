# Evidências do CP-CAT-01

A fundação e a migração do acervo estão implementadas no checkout local e aguardam aprovação. A execução respeita o capítulo 4.1 do [plano](../plano-de-acao.md); os checkpoints seguintes permanecem pendentes.

A validação foi realizada em 28/11/2026, usando Next.js 16.4.6 e o acervo existente: 7 e-books, 8 artigos publicados e nenhum Markdown pendente. O responsável também solicitou nesta execução a faixa de filtros de e-books em linha única, botões de 32 px, fonte de 11 px e ocultação da barra visual de rolagem.

## Implementação e arquivos

| Arquivos | Resultado local |
| --- | --- |
| `web/data/content-taxonomy.ts` | Referência compartilhada com as seis categorias e 30 subcategorias oficiais, IDs e nomes separados |
| `web/lib/content-classification.ts` | Rejeição de categoria desconhecida, lista vazia ou inválida, repetição e subcategoria de outra categoria |
| `web/types/home-book.ts`, `web/types/scientific-article.ts` | Categoria tipada e lista não vazia de IDs de subcategorias nos dois modelos |
| `web/types/mdx.d.ts`, `web/next.config.ts` | Export `editorial` tipado, formato MDX explícito para `.md` e três redirecionamentos exatos |
| `web/data/home-books.ts` | Classificação aprovada dos produtos, validação do cadastro, filtros derivados da lista oficial e apresentação “Vitaminas” |
| `web/data/library/categories.ts` | Seis categorias derivadas da taxonomia, mantendo descrições e materiais relacionados como dados próprios |
| `web/data/library/articles.ts` | Componente e classificação importados do mesmo Markdown, novos caminhos e atualização exclusiva de `updatedAt` |
| `web/components/book-card.tsx`, `web/components/home-hero-slider.tsx`, `web/components/home-library-articles.tsx`, `web/app/ebooks/[slug]/page.tsx` | Nomes de apresentação legíveis, incluindo a identificação temática da home |
| `web/components/ebook-catalog.tsx`, `web/app/globals.css` | Filtro por ID com nomes legíveis; faixa sem quebra, rolagem interna sem barra visual, altura de 32 px, fonte de 11 px e foco que revela o botão |
| `web/app/biblioteca/[slug]/page.tsx` | Compatibilidade do ramo demonstrativo de desenvolvimento com o novo ID tipado |
| `web/package.json`, `web/tests/run-library.cjs`, `web/tests/library.test.cjs` | Comando `test:library`, compilação temporária e testes com `node:test`, sem dependências novas |
| `web/next-env.d.ts` | Atualização automática do Next.js para os tipos de rotas de `.next/types`, produzida pelo build |
| `.agents/skills/b2b-criar-artigo/SKILL.md`, `.agents/skills/b2b-publicar-artigo/SKILL.md` | Categorias oficiais, export de classificação, validação de pertencimento e igualdade entre pasta e metadados |
| `editorial/README.md` | Estrutura e contrato editorial correspondentes ao código; recursos futuros identificados como pendentes |
| `editorial/publicados/**/*.md` | Oito arquivos com export editorial; seis mudaram somente de pasta e dois permaneceram em Comportamento alimentar |
| `editorial/pendentes/*/.gitkeep`, `editorial/publicados/{nutricao-e-condicoes-de-saude,gestao-e-desenvolvimento-profissional}/.gitkeep` | Seis categorias em ambos os estados, com oito marcadores nas pastas vazias |
| `docs/reestruturacao-categorias-biblioteca-artigos/README.md` e esta pasta de evidências | Índice do resultado local, inventário, registros de execução e capturas |

`web/app/ebooks/page.tsx` e `web/app/sitemap.ts` já consomem os cadastros derivados. Não precisaram de edição: o catálogo recebe as seis opções e o sitemap usa os novos slugs sem duplicar a taxonomia.

## Preservação e migração

O [inventário do acervo](cp-cat-01-acervo.json) registra cada caminho de origem e destino, símbolo importado, ID, slug, datas, versão, e-book principal, tamanho e SHA-256 do corpo. Os nomes completos dos arquivos, incluindo seus prefixos de data, estão preservados.

| Pasta anterior em `editorial/publicados/` | Pasta final | Arquivos |
| --- | --- | --- |
| `comportamento-alimentar` | `comportamento-alimentar` | 2 |
| `micronutrientes` | `nutrientes-e-metabolismo` | 2 |
| `suplementacao` | `suplementacao-nutricional` | 2 |
| `pratica-clinica` | `pratica-e-raciocinio-clinico` | 2 |

A comparação removeu somente o bloco inicial `export const editorial = {...};` e as duas quebras de linha que o separam do H1. Os oito SHA-256 resultantes são iguais aos registrados antes da edição. A comparação adicional com `git show HEAD:<caminho-anterior>` também confirmou os oito corpos. Portanto, H1, resumo editorial, corpo e referências do Markdown estão preservados byte a byte.

O confronto entre os registros anteriores e atuais confirmou a preservação de `id`, slug, versão, `publishedAt`, `reviewedAt` e `primaryProductSlug`. Todos os `updatedAt` passaram a `2026-11-28`, data real da integração local, como determina o capítulo 1 do plano. A migração não representa revisão científica.

A apresentação “Vitaminas” foi aplicada ao título do produto, ao título curto do hero e ao título SEO correspondente. O slug, a capa, a amostra, o texto descritivo, as citações do PDF-fonte e os dados comerciais foram preservados. Coleção e tags continuam independentes da classificação temática.

O [estado Git inicial](cp-cat-01-git-inicial.txt) registra as alterações e exclusões preexistentes. Foram preservadas as alterações alheias em `landing-page-design`, `docs/bianca`, os novos materiais e as exclusões de imagens e documentos. O README editorial e o índice desta tarefa receberam somente a adequação autorizada. Não houve staging, commit, push, merge, deploy ou alteração de serviço externo.

## Comandos e resultados

Os comandos de aplicação foram executados em `web/`. Os testes usam dados locais e compilação temporária; não foram executados testes de provedores ou formulários reais.

| Comando | Resultado final |
| --- | --- |
| `npm run test:library` | 15 testes aprovados, zero falhas |
| `npm run typecheck` | Sem erros TypeScript |
| `npm run build` | Build concluído; 43 páginas estáticas geradas |
| `git diff --check`, na raiz | Sem erros de whitespace |
| `python3 /home/cg/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/b2b-criar-artigo` | `Skill is valid!` |
| Mesmo validador para `.agents/skills/b2b-publicar-artigo` | `Skill is valid!` |

Os scripts de navegador usam o Playwright já disponível em `/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright` e o Chrome do ambiente. Não são dependências da aplicação.

Os registros de saída ficam em [testes](cp-cat-01-test-library.txt), [typecheck](cp-cat-01-typecheck.txt) e [build](cp-cat-01-build.txt). A validação das skills comprova a estrutura; o ensaio completo do fluxo editorial em cópia temporária continua reservado ao CP-CAT-04.

A suíte cobre as classificações válidas, os casos inválidos, as pastas oficiais, as categorias vazias, os slugs originais, os vínculos com produtos e o MDX de todos os artigos. Também verifica a rejeição de classificação inválida pelo cadastro antes de listar artigos.

O teste de sitemap usa `VERCEL_ENV=production` somente no processo isolado de teste, restaurando o valor ao terminar. Foram conferidas 24 URLs: páginas principais, sete produtos, seis categorias e oito artigos. O sitemap local continua vazio; nenhum arquivo de ambiente real foi alterado. A listagem geral permanece fora do sitemap porque ainda não foi implementada.

## Navegador local

Foi usado Chromium com Playwright disponível no ambiente, sem instalar dependências no projeto. O servidor de build foi iniciado com `npm run start -- --port 3100`; o servidor existente em `localhost:3000` foi preservado. O servidor de teste da porta 3100 foi encerrado após a validação.

A execução do [script de rotas](cp-cat-01-rotas.cjs), com `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-01-rotas.cjs` na raiz, conferiu 24 rotas em cada largura de 390, 768 e 1440 px. O [registro por rota](cp-cat-01-browser.json) contém os 72 resultados, títulos, canonical, robots e medições de overflow.

- Home, catálogo, biblioteca, todos os produtos, todos os artigos e as seis categorias retornaram 200.
- Os dois temas sem acervo mostraram estado vazio real, sem artigo demonstrativo.
- Os artigos apresentaram categoria legível, um único H1 e referências renderizadas; o export editorial não apareceu no corpo.
- As seis categorias do catálogo foram selecionadas por teclado em cada largura, totalizando 18 verificações. Os resultados foram 2, 2, 1, 2, 0 e 0 materiais na ordem oficial; “Todos” restaurou os sete produtos.
- As sete rotas de amostra retornaram 200. Slugs inexistentes de artigo, produto e categoria retornaram 404; a fixture isolada também retornou 404.
- Canonicals locais seguiram o origin `http://localhost:3000` definido pelo código, mesmo no servidor de teste da porta 3100. As páginas permaneceram com `noindex`.
- Nenhuma das páginas verificadas apresentou rolagem horizontal global ou erro JavaScript.

| Origem | Status | Destino | Status do destino |
| --- | --- | --- | --- |
| `/biblioteca/micronutrientes` | 308 | `/biblioteca/nutrientes-e-metabolismo` | 200 |
| `/biblioteca/suplementacao` | 308 | `/biblioteca/suplementacao-nutricional` | 200 |
| `/biblioteca/pratica-clinica` | 308 | `/biblioteca/pratica-e-raciocinio-clinico` | 200 |

As requisições de origem não seguiram redirecionamentos automaticamente; os destinos foram requisitados separadamente. A navegação pelo navegador confirmou o destino final, sem cadeia ou loop.

### Faixa de filtros de e-books

A execução do [script da faixa](cp-cat-01-filtros.cjs), com `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-01-filtros.cjs` na raiz, verificou 320, 390, 425, 768, 1131, 1271, 1440 e 1920 px. A captura de 768 px usa altura de 914 px, como a referência enviada pelo responsável.

O [registro da faixa](cp-cat-01-filter-scroll.json) contém as medidas dos sete botões em cada largura: 32 px de altura e fonte de 11 px, todos na mesma linha. Também confirma `overflow-x: auto`, `scrollbar-width: none` e a ocultação do pseudo-elemento da barra no Chromium.

A rolagem horizontal por wheel foi conferida quando o conteúdo excedeu a faixa. Tab revelou os filtros fora da área inicial; Space selecionou a última categoria e permitiu retornar a “Todos”. O foco permaneceu visível, sem rolagem horizontal global.

Um gesto de toque real, enviado ao Chromium por CDP, deslocou a faixa em 390 px de largura sem trocar a categoria selecionada. O movimento horizontal permaneceu dentro da faixa. A regra de 32 px e 11 px está restrita aos botões dentro de `.category-filter`, preservando os controles de amostra que compartilham a classe base.

Foram inspecionadas visualmente as capturas do catálogo, do artigo de magnésio e de categoria vazia em móvel e desktop. As imagens só foram capturadas depois da confirmação de carregamento; a faixa também foi capturada nas larguras de referência.

| Captura | Móvel | Desktop |
| --- | --- | --- |
| Catálogo completo | [390 px](cp-cat-01-ebooks-390.png) | [1440 px](cp-cat-01-ebooks-1440.png) |
| Artigo de magnésio | [390 px](cp-cat-01-artigo-390.png) | [1440 px](cp-cat-01-artigo-1440.png) |
| Categoria vazia | [390 px](cp-cat-01-categoria-vazia-390.png) | [1440 px](cp-cat-01-categoria-vazia-1440.png) |
| Faixa de filtros | [390 px](cp-cat-01-filtros-390.png) e [768 px](cp-cat-01-filtros-768.png) | [1131 px](cp-cat-01-filtros-1131.png), [1440 px](cp-cat-01-filtros-1440.png) e [1920 px](cp-cat-01-filtros-1920.png) |

## Limites e pendências

Não há impedimento técnico identificado para concluir o CP-CAT-01 local. A aprovação do responsável continua pendente.

A exibição de subcategorias nas páginas e cards de artigos, o filtro de subcategoria, a listagem geral, a busca e a ordenação pertencem aos próximos checkpoints. A rota `/biblioteca/artigos` ainda retorna 404, conforme o limite desta etapa.

O ramo demonstrativo de desenvolvimento na página de categoria permanece adaptado ao novo ID, sem ser acionado pelo acervo real. Sua remoção está prevista no CP-CAT-02. As duas categorias sem artigos não usam esse ramo.

Build, testes e navegação locais não comprovam publicação, indexação ou tráfego. Nenhum desses resultados foi declarado como validação externa.

STATUS: AGUARDANDO APROVAÇÃO DO CP-CAT-01
