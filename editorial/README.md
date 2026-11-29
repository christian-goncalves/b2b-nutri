# Editorial

## Categorias e subcategorias acordadas

- **Comportamento alimentar**
  - Neurociência do comer
  - Mindful eating
  - Fome e saciedade
  - Hábitos alimentares
  - Regulação emocional
  - Aplicação clínica
  - Mecanismos do comportamento

- **Nutrientes e metabolismo**
  - Vitaminas
  - Minerais
  - Macronutrientes
  - Bioquímica e metabolismo

- **Suplementação nutricional**
  - Evidências científicas
  - Aplicações clínicas
  - Interações e contraindicações

- **Prática e raciocínio clínico**
  - Anamnese
  - Avaliação nutricional
  - Exames laboratoriais
  - Conduta nutricional
  - Acompanhamento
  - Pré-atendimento

- **Nutrição e condições de saúde**
  - Saúde intestinal
  - Saúde da mulher
  - Saúde metabólica
  - Obesidade
  - Nutrição esportiva

- **Gestão e desenvolvimento profissional**
  - Cursos e formação
  - Ferramentas digitais
  - Gestão de consultório
  - Marketing profissional
  - Organização e produtividade

## Regras da classificação

Esta é a referência editorial acordada para e-books e artigos. Cada conteúdo recebe uma categoria principal e uma ou mais subcategorias pertencentes a ela.

- Classifique pelo foco do conteúdo. A categoria de um artigo pode ser diferente da categoria do e-book de origem.
- Use subcategorias que representem assuntos centrais, evitando acrescentá-las por uma menção incidental.
- Preserve os nomes das seis categorias. Novas subcategorias dependem de decisão explícita de Christian e Bianca.
- Mantenha categoria, subcategoria, coleção, formato e tags como conceitos distintos. E-book e artigo são formatos; Mente Clínica é uma coleção.
- Todo artigo publicado na biblioteca precisa de um e-book principal associado, existente no catálogo e com vínculo editorial defensável.

Pendentes e publicados devem usar as mesmas categorias. A organização acordada mantém pastas por categoria e registra as subcategorias como metadados, sem criar subpastas para elas.

## Estrutura no checkout

A aplicação usa os IDs de [content-taxonomy.ts](../web/data/content-taxonomy.ts), compartilhados por e-books e artigos. Os dois modelos exigem uma categoria e uma lista não vazia de subcategorias válidas. O [validador](../web/lib/content-classification.ts) rejeita categoria desconhecida, lista vazia, repetição e subcategoria de outra categoria.

Pendentes e publicados têm as seis pastas oficiais: `comportamento-alimentar`, `nutrientes-e-metabolismo`, `suplementacao-nutricional`, `pratica-e-raciocinio-clinico`, `nutricao-e-condicoes-de-saude` e `gestao-e-desenvolvimento-profissional`. Pastas sem artigos contêm `.gitkeep`.

Cada Markdown começa com um export de classificação, seguido por uma linha vazia e pelo H1:

```mdx
export const editorial = {
  category: "nutrientes-e-metabolismo",
  subcategories: ["vitaminas"]
};
```

O ID da pasta corresponde a `editorial.category`. Os IDs de subcategorias pertencem à categoria informada. O carregador interpreta `.md` como MDX e mantém o export fora do texto visível. O cadastro importa o componente e o export do mesmo arquivo, sem outra classificação manual.

```text
editorial/
├── README.md
├── pendentes/
│   └── <categoria>/<slug>.md
└── publicados/
    └── <categoria>/<publishedAt>-<titulo-normalizado>.md
```

`pendentes/` reúne artigos finalizados pela skill de criação e aguardando integração à biblioteca. `publicados/` reúne os artigos integrados e validados na aplicação local.

Mover um Markdown para publicados não o cadastra na aplicação. O cadastro usa imports explícitos em [articles.ts](../web/data/library/articles.ts), que precisam corresponder ao caminho real do arquivo.

## Fluxo editorial atual

1. Use [b2b-criar-artigo](../.agents/skills/b2b-criar-artigo/SKILL.md) para produzir um artigo a partir do PDF indicado. A skill consulta pendentes e publicados para evitar sobreposição temática e salva o Markdown e seu export de classificação na pasta da categoria oficial.
2. Revise o texto antes de solicitar sua integração. A criação do artigo mantém o arquivo em pendentes.
3. Use [b2b-publicar-artigo](../.agents/skills/b2b-publicar-artigo/SKILL.md) para validar a classificação, sua correspondência com a pasta e o vínculo com um e-book existente e publicado. A skill orienta cadastrar o artigo, validar a página e os cards na categoria e na listagem geral, e mover o arquivo para publicados. Componente e metadados são importados do mesmo arquivo e a validação se repete após a movimentação.

Nesse fluxo, publicar significa integrar ao checkout local. Commit, push e deploy são operações separadas e exigem autorização explícita.

O export contém somente `category` e `subcategories`. Essa exceção não permite ficha técnica, status, checklist, datas, versão ou blocos de processo no corpo científico.

As skills são instruções para o agente, sem um publicador automático. Em lotes, a publicação usa um inventário inicial fechado e valida um artigo por vez. Falhas isoladas exigem recuperar somente a integração daquele item antes de continuar os independentes. Um bloqueio compartilhado interrompe os itens dependentes. O [ensaio temporário e a validação final](../docs/reestruturacao-categorias-biblioteca-artigos/evidencias/cp-cat-04.md) distinguem as verificações executadas das regras apenas revisadas.

A publicação preserva a distinção entre o título e o resumo visíveis e os campos `seoTitle` e `seoDescription`. Em revisões, preserve os identificadores e as URLs públicas existentes, seguindo as regras de datas e versão da skill.

## Classificação inicial aprovada

A tabela registra o enquadramento acordado para o acervo existente. Os artigos são identificados pelo assunto; seus títulos completos e slugs estão no [cadastro de artigos](../web/data/library/articles.ts).

| Categoria | Subcategoria | E-book | Artigos por assunto |
| --- | --- | --- | --- |
| Comportamento alimentar | Aplicação clínica | O Olhar Comportamental na Consulta Nutricional | Transformar a queixa alimentar em perguntas de investigação |
| Comportamento alimentar | Mecanismos do comportamento | Por trás do comportamento alimentar | Investigar o que acontece depois de comer |
| Nutrientes e metabolismo | Vitaminas | Vitaminas | Vitamina B1 e fatores de risco de deficiência |
| Nutrientes e metabolismo | Minerais | Minerais | Interpretação do magnésio sérico |
| Suplementação nutricional | Aplicações clínicas | Guia Prático de Suplementação na Prática Clínica | Creatina; probióticos e prebióticos |
| Prática e raciocínio clínico | Conduta nutricional | Da Escuta à Conduta | Priorização da conduta nutricional |
| Prática e raciocínio clínico | Pré-atendimento | Antes da Consulta | Uso das respostas de pré-atendimento |

“Vitaminas” é o nome de apresentação no catálogo e no hero. O slug `guia-visual-das-vitaminas`, a capa, a amostra e as citações do PDF-fonte estão preservados.

Nutrição e condições de saúde e Gestão e desenvolvimento profissional permanecem previstas mesmo sem conteúdo correspondente no acervo atual.

## Arquivos de referência na aplicação

| Arquivo | Responsabilidade atual |
| --- | --- |
| [Taxonomia compartilhada](../web/data/content-taxonomy.ts) | IDs, nomes e relações entre categorias e subcategorias |
| [Validador](../web/lib/content-classification.ts) | Integridade da classificação nos cadastros |
| [Categorias da biblioteca](../web/data/library/categories.ts) | Nomes, slugs e e-books relacionados de cada categoria editorial |
| [Cadastro de artigos](../web/data/library/articles.ts) | Imports dos Markdown, metadados, vínculos com e-books e seleção dos artigos aprovados |
| [Modelo de artigo](../web/types/scientific-article.ts) | Campos e tipos exigidos no cadastro editorial, incluindo subcategorias |
| [Catálogo de e-books](../web/data/home-books.ts) | Produtos publicados, categorias e slugs dos materiais associados aos artigos |
| [Modelo de e-book](../web/types/home-book.ts) | Categoria, subcategorias, coleção e demais campos do produto |
| [Índice da biblioteca](../web/app/biblioteca/page.tsx) | Entrada pública da biblioteca e cards de categorias |
| [Página da categoria](../web/app/biblioteca/[slug]/page.tsx) | Artigos da categoria e materiais relacionados |
| [Card de artigo](../web/components/library-article-card.tsx) | Categoria, subcategorias e link do artigo nas listagens |
| [Navegação de artigos](../web/components/library-article-browser.tsx) | Busca, filtros, ordenação, contagem acessível e estado vazio; categoria fixa nas páginas temáticas |
| [Regras da listagem](../web/lib/library-browser.ts) | Projeção serializável, interseção dos filtros e comparações em pt-BR |
| [Todos os artigos](../web/app/biblioteca/artigos/page.tsx) | Listagem geral dos artigos aprovados, renderizada inicialmente no servidor |
| [Página individual do artigo](../web/app/biblioteca/artigos/[slug]/page.tsx) | Cabeçalho, corpo Markdown/MDX, referências e material relacionado |

O [diagnóstico da classificação e navegação](../docs/analise-diagnostico/taxonomia-categorias-subcategorias-editorial.md) reúne as evidências do estado anterior à adequação. As páginas individuais de e-books e artigos mostram as subcategorias abaixo da categoria. A coleção do e-book permanece separada. Cards de artigos também mostram subcategorias; cards de e-books e de categorias mantêm somente a categoria ou o tema. As páginas temáticas filtram por subcategorias com artigos disponíveis, preservam a categoria fixa e exibem estado vazio nos temas sem acervo. O filtro recebe apenas dados de apresentação serializáveis; o conteúdo MDX permanece no servidor.

O catálogo oferece as seis categorias e a biblioteca deriva suas rotas temáticas da taxonomia. O índice mantém os seis cards, o botão “Visualizar todos os artigos” para `/biblioteca/artigos` e o texto “Ou pesquise por categoria”.

A listagem geral contém somente os artigos aprovados. A busca consulta título, resumo e tags, ignora caixa e acentos e exige todos os termos informados no mesmo artigo. Categoria, subcategoria e busca combinam por interseção. As seis categorias permanecem disponíveis, incluindo as vazias; as opções de subcategoria dependem da categoria escolhida e dos artigos disponíveis, sem depender da busca digitada. Sem categoria selecionada, o filtro de subcategoria fica desabilitado. Trocar a categoria limpa a subcategoria incompatível.

“Mais recentes” usa a publicação em ordem decrescente, com desempate por título e slug. “Título A-Z” e “Categoria” usam comparação em pt-BR; a segunda ordena pelo nome da categoria, título e slug. A limpeza restaura busca vazia, filtros gerais e “Mais recentes”. Nas páginas temáticas, mantém a categoria fixa. O estado dos controles fica no navegador e não é compartilhado pela URL. A listagem inicial e seus links são renderizados no servidor; a interação com os controles depende de JavaScript. A busca não consulta o corpo científico completo.

A rota geral possui metadados próprios e integra o sitemap quando a indexação de produção está habilitada. A configuração local continua sem indexação.

O [escopo aprovado e o plano de ação](../docs/reestruturacao-categorias-biblioteca-artigos/README.md) organizam as decisões de navegação, a migração e seus critérios de aceite. Esta página permanece como referência da classificação editorial e do enquadramento inicial do acervo.

Antes de editar a aplicação, siga [AGENTS.md](../AGENTS.md), [web/AGENTS.md](../web/AGENTS.md), o [roteiro](../docs/roteiro.md) e as [decisões de implementação](../docs/decisoes-implementacao.md). PDFs comerciais completos permanecem fora da área pública; use somente amostras separadas e autorizadas.
