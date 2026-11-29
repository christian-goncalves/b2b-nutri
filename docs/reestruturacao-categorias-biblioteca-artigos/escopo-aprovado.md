# Escopo aprovado da reestruturação editorial

**Uma classificação compartilhada para e-books e artigos, com navegação por categoria, subcategoria e listagem geral de artigos.**

| Campo | Definição |
| --- | --- |
| Status | Escopo aprovado; execução local registrada no [índice atual](README.md) |
| Responsáveis | Christian, responsável pelo projeto, e Bianca, responsável editorial |
| Público deste documento | Responsáveis pelo projeto e pessoa ou agente implementador |
| Referência da classificação | [Editorial](../../editorial/README.md) |
| Execução | [Plano de ação](plano-de-acao.md) |

## 1. Classificação e acervo

Os nomes oficiais das categorias, a lista de subcategorias e o enquadramento inicial dos conteúdos são os registrados no README editorial. Essa referência inclui as ampliações aprovadas durante a descoberta.

- Cada conteúdo tem uma categoria principal e uma ou mais subcategorias pertencentes a ela.
- A classificação considera o foco do conteúdo; o artigo pode ter categoria diferente daquela do e-book de origem.
- As categorias principais ficam disponíveis mesmo sem conteúdo.
- Novas subcategorias dependem de decisão explícita de Christian e Bianca. As skills não criam nomes automaticamente.
- Categoria, subcategoria, coleção, formato e tags são conceitos distintos.
- O nome de apresentação do e-book de vitaminas é “Vitaminas”. Seu slug público é preservado.

## 2. Páginas e apresentação

| Local | Comportamento aprovado |
| --- | --- |
| `/ebooks` | “Todos” e as seis categorias oficiais disponíveis no filtro, inclusive as vazias. Cards de e-book mostram a categoria, sem subcategorias. |
| `/ebooks/[slug]` | Categoria e, abaixo dela, subcategorias. A coleção existente continua como informação própria. |
| `/biblioteca` | Título “Biblioteca científica”, botão grande “Visualizar todos os artigos”, texto “Ou pesquise por categoria” e os seis cards de categorias. Esses cards não mostram subcategorias. |
| `/biblioteca/[categoria]` | Artigos daquela categoria, filtro por subcategoria e identificação de categoria e subcategorias nos cards dos artigos. Categoria sem artigos tem estado vazio. |
| `/biblioteca/artigos` | Página própria para todos os artigos aprovados, com busca, filtros e ordenação. Os cards mantêm a mesma identificação temática usada nas categorias. |
| `/biblioteca/artigos/[slug]` | Categoria e subcategorias identificadas no cabeçalho do artigo. |

Não haverá páginas próprias para subcategorias nesta tarefa. A escolha de subcategoria afunila a listagem de artigos dentro da página em uso.

## 3. Busca, filtros e ordenação

A listagem geral permite buscar em título, resumo e tags. A busca combina com filtros por categoria e subcategoria.

| Ordenação | Regra |
| --- | --- |
| Mais recentes | Padrão inicial, usando a data de publicação em ordem decrescente |
| Título A-Z | Ordem alfabética dos títulos |
| Categoria | Ordem alfabética da categoria e, dentro dela, do título |

A página de categoria mantém seu recorte e permite filtrar por subcategoria. Uma busca ou combinação sem correspondência apresenta estado vazio, sem incluir conteúdos pendentes ou demonstrativos.

## 4. Organização e fluxo editorial

Pendentes e publicados usam as mesmas categorias principais, com pastas por categoria. As subcategorias são metadados do artigo, definidos na criação e preservados na publicação.

As skills continuam com responsabilidades separadas: criar produz o artigo pendente; publicar integra o artigo à biblioteca local e valida sua página e seu card antes de concluir a movimentação.

Todo artigo publicado continua exigindo um e-book principal cadastrado e um vínculo editorial defensável. A mudança de classificação preserva o texto científico, as referências e os vínculos existentes com produtos.

## 5. Endereços e limites

Os endereços das categorias serão alinhados aos nomes oficiais, com redirecionamentos dos antigos. Os slugs individuais dos e-books e artigos permanecem estáveis.

O escopo inclui a adequação dos cadastros, modelos, imports, metadados editoriais, interfaces, skills, links internos e SEO afetados pela classificação.

Permanecem fora desta tarefa: redesign da marca, criação de artigos ou produtos, revisão científica, alteração das capas ou PDFs, integração de serviços, envio de e-mails e mudanças em Google Sheets, Hotmart ou DNS. Commit, push, merge e deploy exigem autorização própria.

## 6. Confirmação

- 2026-11-28, Christian: confirmou o conjunto de decisões, incluindo a classificação inicial, e solicitou a documentação e o plano de ação.

As decisões de produto estão fechadas. As escolhas técnicas do plano descrevem a implementação proposta e continuam sujeitas à validação nos checkpoints.
