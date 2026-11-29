# Evidências do CP-CAT-02

A identificação temática e o filtro por subcategoria estão implementados e validados no checkout local. O CP-CAT-01 foi aprovado por Christian em 28/11/2026; este registro cobre exclusivamente o capítulo 4.2 do [plano](../plano-de-acao.md) e aguarda aprovação do responsável.

A execução local de 28/11/2026 usou Next.js 16.4.6, sem novas dependências. Foram lidos os dois AGENTS, roteiro, decisões, escopo, plano integral, README editorial e evidências anteriores. O diagnóstico foi consultado como registro histórico. A documentação instalada de Server and Client Components orientou a fronteira de serialização; os tokens e componentes do Design System, junto dos estilos atuais, orientaram a interface. Foram aplicadas as skills `landing-page-design` e `technical-writing`.

## Implementação e arquivos

| Arquivo | Resultado desta etapa |
| --- | --- |
| `web/types/scientific-article.ts` | Tipo `ScientificArticlePresentation` com ID, slug, título, resumo, categoria, subcategorias, tags e datas de publicação e atualização |
| `web/components/content-subcategories.tsx`, novo | Lista de nomes oficiais reutilizada nos produtos, cabeçalhos e cards de artigos |
| `web/components/library-article-browser.tsx`, novo | Componente cliente com categoria fixa, opções de subcategoria com artigos disponíveis, limpeza, contagem acessível e estado vazio |
| `web/components/library-article-card.tsx` | Categoria seguida das subcategorias; recebe o tipo de apresentação; contrato demonstrativo removido |
| `web/app/biblioteca/[slug]/page.tsx` | Projeção explícita dos campos serializáveis no servidor; filtro temático; remoção do ramo demonstrativo de desenvolvimento associado a `nutrientes-e-metabolismo` |
| `web/app/biblioteca/artigos/[slug]/page.tsx` | Subcategorias abaixo da categoria no cabeçalho; corpo MDX permanece no servidor |
| `web/app/ebooks/[slug]/page.tsx` | Subcategorias abaixo da categoria; coleção continua em parágrafo separado |
| `web/app/biblioteca/page.tsx` | Seis cards mantidos; posição do botão “Visualizar todos os artigos” preparada com botão nativo desabilitado e indicação “Em breve” |
| `web/app/globals.css` | Estilos locais da identificação, filtro e posição do botão; sem alterações nas regras da faixa de e-books |
| `editorial/README.md`, `docs/reestruturacao-categorias-biblioteca-artigos/README.md` | Descrição do comportamento implementado, índice destas evidências e separação dos recursos pendentes |
| `evidencias/cp-cat-02-*` e este documento | Estado Git inicial, integridade, scripts, saídas, medições e capturas desta etapa |

`library-category-card.tsx`, `book-card.tsx` e `ebook-catalog.tsx` foram inspecionados e preservados. Cards de categorias e de e-books continuam sem subcategorias. A taxonomia e os cadastros não receberam alterações.

O componente cliente recebe somente a projeção declarada na página temática. O componente MDX, referências científicas, revisor e vínculos comerciais não entram nessas props. O cliente aplica novamente o recorte fixo antes de obter opções e resultados. A mudança de rota reinicia o filtro pela chave da categoria. Não foram implementadas busca, ordenação ou listagem geral.

## Preservação e datas

O [estado Git inicial](cp-cat-02-git-inicial.txt) inventaria o trabalho sem commit, incluindo o CP-CAT-01 e exclusões anteriores. A comparação SHA-256 entre o início e o fim está em [preservação](cp-cat-02-preservacao.json): os nove arquivos existentes editados por esta tarefa correspondem à tabela acima, além dos dois componentes novos e das novas evidências.

Os oito Markdown publicados e o cadastro de artigos permaneceram iguais ao início da etapa. Corpos, referências, IDs, slugs, vínculos com produtos, `publishedAt`, `reviewedAt`, `updatedAt` e versões foram preservados. O `updatedAt` já registrava `2026-11-28` pela integração do CP-CAT-01; esta etapa não registra revisão científica. Catálogo, capas, PDFs de amostra e dados comerciais também permaneceram preservados. Não houve criação ou cadastro de artigos, fixtures ou produtos.

Os arquivos de evidências do CP-CAT-01 e o diagnóstico da taxonomia permaneceram intactos. As 44 ausências já existentes no inventário inicial continuaram ausentes; nenhuma exclusão foi restaurada. O registro de integridade também identifica uma mudança concorrente em `docs/analise-diagnostico/captacao-confirmacao-email-entrega-guia.md`, fora do escopo. Esta execução não editou nem restaurou esse arquivo; os hashes observado inicial e final estão registrados separadamente.

Não houve staging, commit, push, merge, deploy, envio de e-mail ou alteração de serviço externo. `git diff --cached --exit-code` terminou com código zero e sem saída.

## Comandos e resultados

Os comandos de aplicação foram executados em `web/`. Os scripts de navegador e `git diff --check` foram executados na raiz. Os links abaixo apontam às saídas reais.

| Comando | Resultado |
| --- | --- |
| `npm run test:library` | [15 testes aprovados, zero falhas](cp-cat-02-test-library.txt) |
| `npm run typecheck` | [Sem erros TypeScript](cp-cat-02-typecheck.txt) |
| `npm run build` | [Build concluído, 43 páginas estáticas geradas](cp-cat-02-build.txt) |
| `git diff --check` | Código zero; [saída vazia](cp-cat-02-diff-check.txt) |
| `npm run start -- --port 3100` | Servidor de build local iniciado em `web/` para o navegador |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-02-rotas.cjs` | [72 verificações de rotas, 18 seleções de categoria de e-books e verificações HTTP](cp-cat-02-rotas.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-02-subcategorias.cjs` | [21 filtros, 24 artigos, 21 produtos, 12 percursos por teclado e três ensaios de layout](cp-cat-02-subcategorias.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-02-filtros.cjs` | [Faixa de e-books em oito larguras e gesto de toque CDP](cp-cat-02-filtros.txt) |
| `node docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-02-detalhes.cjs` | [Capturas dos cabeçalhos de artigo e e-book nas três larguras](cp-cat-02-detalhes.txt) |

Uma tentativa inicial de iniciar o servidor na raiz retornou `ENOENT` por ausência de `package.json`; a execução correta ocorreu em `web/`. Na primeira passagem do script de subcategorias, a expectativa de produto era derivada do artigo associado e falhou para Pré-atendimento. O script foi corrigido para consultar a classificação própria do catálogo, conforme o contrato editorial. Nenhum dado de conteúdo foi alterado para fazer essa conferência passar.

## Navegador e rotas

Foi usado Playwright já disponível em `/opt/codex-desktop/resources/cua_node/lib/node_modules/playwright`, com Chrome do ambiente e origem `http://localhost:3100`. Não foi instalada dependência. O servidor existente em `localhost:3000` foi preservado; o servidor de teste foi encerrado ao concluir a conferência.

O [registro de rotas](cp-cat-02-browser.json) contém status HTTP, H1, canonical, robots e overflow em 390, 768 e 1440 px, com altura de 1000 px. Foram percorridas home, catálogo, índice da biblioteca, sete produtos, oito artigos e seis categorias. Todas essas rotas retornaram 200, sem overflow horizontal global ou erro JavaScript. Todos os artigos mantiveram referências renderizadas e um único H1 visível. Nenhum texto visível apresentou export editorial ou a demonstração de ferritina.

As três origens antigas retornaram 308 sem seguir redirecionamentos, com destinos novos em 200, sem cadeia ou loop. As sete rotas de amostra retornaram 200. Slugs inexistentes de produto, artigo e categoria retornaram 404. `/biblioteca/artigos` e `/biblioteca/artigos/library-article-fake` também retornaram 404. Os canonicals continuaram usando o origin local configurado `http://localhost:3000`; as páginas continuaram com `noindex` e o sitemap local sem URLs.

O [registro de subcategorias](cp-cat-02-subcategorias.json) usa 390, 768 e 1440 px, com altura de 914 px. Confere os nomes da classificação nos oito cabeçalhos de artigo e nos sete produtos. Nas quatro categorias com artigos, cada opção disponível foi selecionada e comparada ao conjunto esperado de slugs, categoria e subcategorias dos cards. Não houve vazamento. Em Nutrientes e metabolismo, “Minerais” mostrou somente o artigo de magnésio; “Vitaminas” mostrou somente o de B1. As opções da categoria não incluem subcategorias de outros pais.

A navegação por teclado usou Home e ArrowDown no select, Tab até “Limpar filtro” e Space para limpar, preservando a categoria e restaurando sua contagem. Foram medidos foco e indicador visual nos controles. Após selecionar Minerais, o retorno pelo índice e a abertura de Comportamento alimentar restauraram “Todas as subcategorias”, sem oferecer Minerais.

`/biblioteca/nutricao-e-condicoes-de-saude` e `/biblioteca/gestao-e-desenvolvimento-profissional` apresentaram 200, zero artigos e a mensagem real de ausência de artigos aprovados nas três larguras. Select e limpeza ficam desabilitados nesses temas. O índice manteve os seis cards, sem subcategorias e sem link ativo para a listagem geral.

Um contexto adicional com JavaScript desabilitado confirmou dois cards e seus links individuais no HTML inicial da categoria Nutrientes e metabolismo em 390 px, conforme o [registro SSR](cp-cat-02-ssr.json). A filtragem interativa depende de JavaScript.

### Faixa de e-books

O [registro da faixa](cp-cat-02-filter-scroll.json) cobre 320, 390, 425, 768, 1131, 1271, 1440 e 1920 px, todas com altura de 914 px. Os sete botões permaneceram na mesma linha, com 32 px de altura, fonte de 11 px, texto sem corte dentro do botão, `overflow-x: auto` restrito à faixa e barra visual oculta. Não houve rolagem horizontal global.

Tab revelou o último filtro inicialmente fora da área visível, com foco visível. Space selecionou a categoria vazia e permitiu retornar a “Todos”, restaurando os sete materiais. Wheel deslocou a própria faixa quando havia excesso de conteúdo. O gesto de toque CDP em 390 px deslocou a faixa em 240 px sem trocar a seleção nem provocar overflow global.

### Capturas

As imagens de página com capas foram obtidas após confirmar `complete` e `naturalWidth > 0`. Foram inspecionadas visualmente a identificação, os cards e cabeçalhos nas larguras exigidas, além dos estados vazios, índice, coleção separada e faixa de e-books.

| Conteúdo | 390 px | 768 px | 1440 px |
| --- | --- | --- | --- |
| Categoria Nutrientes e metabolismo | [Página](cp-cat-02-biblioteca-nutrientes-e-metabolismo-390.png) | [Página](cp-cat-02-biblioteca-nutrientes-e-metabolismo-768.png) | [Página](cp-cat-02-biblioteca-nutrientes-e-metabolismo-1440.png) |
| Filtro Minerais e card de magnésio | [Detalhe](cp-cat-02-minerais-card-390.png) | [Detalhe](cp-cat-02-minerais-card-768.png) | [Detalhe](cp-cat-02-minerais-card-1440.png) |
| Cabeçalho do mesmo artigo | [Detalhe](cp-cat-02-artigo-cabecalho-390.png) | [Detalhe](cp-cat-02-artigo-cabecalho-768.png) | [Detalhe](cp-cat-02-artigo-cabecalho-1440.png) |
| Identificação do e-book Minerais | [Detalhe](cp-cat-02-ebook-identificacao-390.png) | [Detalhe](cp-cat-02-ebook-identificacao-768.png) | [Detalhe](cp-cat-02-ebook-identificacao-1440.png) |
| Produto com coleção separada | [Página](cp-cat-02-ebooks-o-olhar-comportamental-na-consulta-nutricional-390.png) | [Página](cp-cat-02-ebooks-o-olhar-comportamental-na-consulta-nutricional-768.png) | [Página](cp-cat-02-ebooks-o-olhar-comportamental-na-consulta-nutricional-1440.png) |
| Índice com seis temas e botão desabilitado | [Página](cp-cat-02-biblioteca-390.png) | [Página](cp-cat-02-biblioteca-768.png) | [Página](cp-cat-02-biblioteca-1440.png) |
| Nutrição e condições de saúde vazia | [Página](cp-cat-02-biblioteca-nutricao-e-condicoes-de-saude-390.png) | [Página](cp-cat-02-biblioteca-nutricao-e-condicoes-de-saude-768.png) | [Página](cp-cat-02-biblioteca-nutricao-e-condicoes-de-saude-1440.png) |
| Gestão e desenvolvimento profissional vazia | [Página](cp-cat-02-biblioteca-gestao-e-desenvolvimento-profissional-390.png) | [Página](cp-cat-02-biblioteca-gestao-e-desenvolvimento-profissional-768.png) | [Página](cp-cat-02-biblioteca-gestao-e-desenvolvimento-profissional-1440.png) |
| Faixa de e-books, altura de 914 px | [Viewport](cp-cat-02-filtros-390.png) | [768 × 914](cp-cat-02-filtros-768.png) | [Viewport](cp-cat-02-filtros-1440.png) |

## Limites e pendências

O acervo atual usa uma subcategoria por conteúdo. Para conferir quebra de linha com múltiplos nomes e texto longo, o script acrescentou temporariamente itens à lista de subcategorias no DOM de um card e mediu ausência de corte e overflow nas três larguras. As capturas [390](cp-cat-02-multiplas-dom-390.png), [768](cp-cat-02-multiplas-dom-768.png) e [1440](cp-cat-02-multiplas-dom-1440.png) identificam esse ensaio. Ele não alterou arquivos editoriais, dados, rotas ou build e não representa conteúdo aprovado.

As opções do filtro são derivadas das subcategorias que possuem artigos na categoria. Por isso, o acervo real atual não oferece uma opção de subcategoria sem resultado; os estados vazios reais foram conferidos nas duas categorias sem acervo. Não foram introduzidas fixtures para produzir uma combinação artificial na aplicação.

Não há impedimento identificado para concluir esta etapa local. Busca, ordenação, ativação do botão geral, texto “Ou pesquise por categoria” e a página `/biblioteca/artigos` continuam reservados ao CP-CAT-03. O ensaio das skills continua reservado ao CP-CAT-04. Build e navegador locais não comprovam publicação, indexação, tráfego ou validação em serviços externos.

STATUS: AGUARDANDO APROVAÇÃO DO CP-CAT-02
