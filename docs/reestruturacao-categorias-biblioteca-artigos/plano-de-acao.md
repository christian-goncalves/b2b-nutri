# Plano de ação para reestruturar a classificação editorial

> Registro do plano aprovado antes da execução. O [índice atual](README.md) reúne as aprovações e evidências locais; os estados iniciais e as propostas abaixo permanecem como contexto histórico.

**Migrar os dados e o fluxo editorial antes de concluir as novas interfaces da biblioteca.**

| Campo | Definição |
| --- | --- |
| Status | Plano elaborado; execução não iniciada |
| Responsáveis | Christian e Bianca, com implementação por pessoa ou agente autorizado |
| Escopo aprovado | [Decisões de produto](escopo-aprovado.md) |
| Categorias e classificação do acervo | [Referência editorial](../../editorial/README.md) |
| Estado anterior | [Diagnóstico](../analise-diagnostico/taxonomia-categorias-subcategorias-editorial.md) |

## 1. Resultado esperado e limites

A aplicação usará uma referência compartilhada de categorias e subcategorias. O artigo manterá sua classificação desde o arquivo pendente até o cadastro publicado, e a biblioteca oferecerá os caminhos de navegação definidos no escopo aprovado.

O resultado verificável será o conjunto de arquivos migrados, páginas locais funcionais, redirecionamentos e evidências de validação. O escopo e a classificação editorial já foram aprovados; este plano não os reabre.

O texto científico dos artigos, seus identificadores, `publishedAt`, `reviewedAt` e versões ficam preservados nesta migração técnica. Como a classificação pública muda, `updatedAt` acompanha a data real de integração, conforme a skill de publicação. A ordenação por publicação continua usando `publishedAt`.

O nome de apresentação do produto passa a “Vitaminas”, conforme aprovado. Capas, amostras, coleções e integrações existentes permanecem fora da intervenção.

## 2. Base técnica verificada

Os fatos abaixo foram conferidos no checkout do commit `9f87fd8f26bd817c50056f6b42d1f68263bd2d63`, em 28/11/2026. Alterações locais preexistentes devem ser preservadas e inventariadas novamente antes da execução.

| Fonte | Fato que orienta o plano |
| --- | --- |
| `web/data/home-books.ts:184-185` | As opções de categoria dos e-books são derivadas dos produtos publicados. |
| `web/data/library/categories.ts:1-45` | A biblioteca mantém outro cadastro, com slugs usados nas rotas e no tipo dos artigos. |
| `web/types/home-book.ts:9-32` e `web/types/scientific-article.ts:16-36` | Os dois modelos não representam subcategorias. |
| `web/data/library/articles.ts:3-10,267-311` | O cadastro importa os Markdown explicitamente, valida o vínculo com produto e seleciona artigos por categoria. |
| `web/next.config.ts` e `web/types/mdx.d.ts` | O projeto carrega `.md` e `.mdx`; a declaração TypeScript de `.md` contém somente o componente padrão. |
| `web/node_modules/next/dist/docs/01-app/02-guides/mdx.md`, seção Frontmatter | O Next.js instalado admite exports MDX e não oferece YAML frontmatter por padrão. |
| `web/node_modules/@mdx-js/loader/lib/index.js` e `@mdx-js/mdx/lib/util/create-format-aware-processors.js` | O carregador considera o formato do arquivo; a extensão `.md` requer cuidado para exportar metadados em vez de exibi-los. |
| `web/app/biblioteca/` e diagnóstico | Há índice, categoria e artigo individual; a página da listagem geral ainda não existe. |
| `web/app/sitemap.ts:7-23` e `web/lib/seo.ts` | Sitemap e indexação são condicionados ao ambiente de produção. |
| `web/tests/run-forms.cjs` e `web/package.json` | Há um padrão local de testes com TypeScript, `node:test`, typecheck e build, sem necessidade de outro framework. |

A compilação isolada em memória dos oito Markdown publicados, acrescidos de um export editorial de exemplo, passou com `format: "mdx"`. O export não entrou no corpo renderizável. Essa prova valida sintaxe, não integração, classificação semântica ou resultado visual.

Antes de escrever código, releia [AGENTS.md](../../AGENTS.md), [web/AGENTS.md](../../web/AGENTS.md), o [roteiro](../roteiro.md), as [decisões](../decisoes-implementacao.md) e a documentação local do Next.js correspondente à alteração. A versão declarada em `web/package.json` é Next.js 16.4.6.

## 3. Direção técnica proposta

### 3.1. Referência compartilhada

> **Por quê e o quê: classificação compartilhada**
>
> **O quê:** criar `web/data/content-taxonomy.ts` com IDs, nomes e relações de pertencimento da classificação acordada; fazer catálogo e biblioteca consumirem essa referência.
>
> **Por quê:** os cadastros independentes permitem nomes e níveis temáticos divergentes. Centralizar exige adaptar os consumidores existentes, inclusive na home.
>
> **Alternativa considerada:** repetir as listas em e-books e biblioteca facilita a alteração inicial, mas mantém a possibilidade de divergência.
>
> **Contingência:** manter a referência editorial como contrato e concluir todos os adaptadores de nomes antes de aprovar o checkpoint de dados.

Os IDs serão estáveis e diferentes dos nomes de apresentação. `HomeBook.category` passará a guardar o ID da categoria; `ScientificArticle.primaryCategory` continuará como ID. Ambos terão `subcategories`, uma lista não vazia de IDs válidos.

O validador em `web/lib/content-classification.ts` rejeitará categoria inexistente, lista vazia, IDs repetidos e subcategoria de outra categoria. O cadastro editorial manterá sua seleção manual de artigos aprovados.

`web/data/library/categories.ts` continuará reunindo descrições e e-books relacionados, derivando os nomes e IDs da referência compartilhada. O catálogo obterá suas opções da lista oficial, na ordem do README editorial, incluindo categorias vazias.

### 3.2. Metadados no próprio artigo

> **Por quê e o quê: classificação no arquivo**
>
> **O quê:** acrescentar um export `editorial` no início do Markdown e configurar explicitamente o formato MDX do carregador existente.
>
> **Por quê:** o mesmo arquivo transporta a classificação entre pendentes e publicados. A opção usa o parser instalado, mas altera a interpretação dos Markdown e exige validação do acervo completo.
>
> **Alternativas consideradas:** YAML frontmatter é familiar, mas requer suporte adicional; um arquivo lateral preserva Markdown puro, mas exige sincronizar e mover dois arquivos por artigo.
>
> **Contingência:** se a integração real falhar, não migrar o acervo nem instalar dependências automaticamente. Corrigir ou revisar a proposta técnica antes de concluir a etapa.

Formato proposto, com IDs ilustrativos pertencentes à classificação acordada:

```mdx
export const editorial = {
  category: "nutrientes-e-metabolismo",
  subcategories: ["vitaminas"]
};

# Título do artigo
```

`web/types/mdx.d.ts` declarará o export tipado. O cadastro importará componente e metadados do mesmo arquivo, usando os metadados como origem de `primaryCategory` e `subcategories`, sem manter outra classificação manual.

A pasta continuará permitindo identificar a categoria e deverá corresponder ao metadado. A publicação verificará essa igualdade. O H1, o resumo, o corpo e as referências serão preservados após o bloco de metadados.

### 3.3. Busca e filtros locais

> **Por quê e o quê: listagem sem serviço**
>
> **O quê:** renderizar a página no servidor e usar um componente cliente para buscar, filtrar e ordenar os dados de apresentação dos artigos aprovados.
>
> **Por quê:** o acervo é local e já está disponível; não há necessidade demonstrada de API, banco ou dependência de busca. Essa abordagem envia os resumos ao navegador e não resolve busca no corpo completo.
>
> **Alternativa considerada:** consultas no servidor facilitam índices externos e volumes maiores, mas adicionam complexidade sem requisito atual.
>
> **Contingência:** a renderização inicial deve mostrar a listagem padrão e seus links. A navegação por categoria permanece disponível como outro caminho.

Criar funções puras em `web/lib/library-browser.ts` e um componente `web/components/library-article-browser.tsx`. Definir em `web/types/scientific-article.ts` um tipo de apresentação com ID, slug, título, resumo, categoria, subcategorias, tags e datas usadas na listagem.

Adaptar o card para receber esse tipo de apresentação. Os dados enviados ao cliente serão serializáveis; componentes MDX e referências de execução permanecem no servidor.

Regras operacionais propostas:

- Busca sem distinção entre maiúsculas, minúsculas e acentos, em título, resumo e tags. Termos separados por espaços devem estar todos presentes no conjunto pesquisável do artigo.
- Filtros combinados por interseção. Categoria “Todas” inclui todo o acervo aprovado; subcategorias são oferecidas conforme a categoria selecionada e os artigos disponíveis.
- Trocar a categoria limpa uma subcategoria incompatível. Sem categoria selecionada, o controle de subcategoria fica desabilitado.
- Em página de categoria, o componente recebe essa categoria como recorte fixo e oferece o filtro de subcategoria.
- Ordenação alfabética com regras de `pt-BR`; empates na data usam título e depois slug, para resultado estável.
- Estado inicial e botão de limpar restauram busca vazia, filtros gerais e “Mais recentes”. Na página temática, preservam o recorte fixo.
- Contagem de resultados acessível, rótulos visíveis, foco por teclado e mensagem de nenhum resultado. O estado fica no componente; compartilhamento de filtros por URL não integra o requisito atual.

### 3.4. Slugs, pastas e redirecionamentos

Usar o mesmo ID da categoria na pasta editorial e no endereço temático. A referência de nomes e subcategorias continua no README editorial; a tabela define sua representação técnica proposta.

| Categoria | ID e segmento de pasta/URL |
| --- | --- |
| Comportamento alimentar | `comportamento-alimentar` |
| Nutrientes e metabolismo | `nutrientes-e-metabolismo` |
| Suplementação nutricional | `suplementacao-nutricional` |
| Prática e raciocínio clínico | `pratica-e-raciocinio-clinico` |
| Nutrição e condições de saúde | `nutricao-e-condicoes-de-saude` |
| Gestão e desenvolvimento profissional | `gestao-e-desenvolvimento-profissional` |

Os diretórios em pendentes e publicados receberão essa mesma estrutura. Preservar o nome completo de cada Markdown publicado, incluindo seu prefixo de data; somente a pasta muda quando necessário.

> **Por quê e o quê: preservar links antigos**
>
> **O quê:** configurar redirecionamentos permanentes exatos em `web/next.config.ts` para as categorias renomeadas.
>
> **Por quê:** os endereços antigos podem continuar em favoritos ou links externos. Os redirecionamentos são cacheáveis e precisam estar corretos antes de qualquer deploy.
>
> **Alternativa considerada:** manter slugs antigos reduz a migração, mas contraria a decisão aprovada de alinhar os endereços à classificação.
>
> **Contingência:** validar origem e destino localmente e manter o deploy separado. Se falhar, o checkpoint não está concluído.

| Origem | Destino |
| --- | --- |
| `/biblioteca/micronutrientes` | `/biblioteca/nutrientes-e-metabolismo` |
| `/biblioteca/suplementacao` | `/biblioteca/suplementacao-nutricional` |
| `/biblioteca/pratica-clinica` | `/biblioteca/pratica-e-raciocinio-clinico` |

`comportamento-alimentar` já corresponde ao nome oficial e não precisa redirecionar para si mesmo. A documentação instalada de `redirects` prevê HTTP 308 para `permanent: true`.

Não usar um redirecionamento amplo de `/biblioteca/:slug`, pois ele alcançaria destinos válidos, incluindo a listagem geral. Preservar os redirecionamentos de domínio já existentes em `web/vercel.json`.

## 4. Execução e checkpoints

Executar na ordem abaixo. Cada etapa deve terminar com aplicação compilável, evidências e relato do checkpoint conforme o protocolo do roteiro. Se uma etapa falhar, corrigir nela antes de avançar.

Os identificadores `CP-CAT-01` a `CP-CAT-04` pertencem somente a esta tarefa. Não reabrem checkpoints anteriores nem aprovam o CP-06 geral. A confirmação do escopo e a solicitação deste plano não registram implementação executada.

Após cada checkpoint de implementação, aguardar a aprovação explícita correspondente, por exemplo `APROVADO CP-CAT-01`. Não separar uma movimentação de Markdown da atualização de seu import entre checkpoints.

### 4.1. CP-CAT-01: fundação e migração do acervo

**Objetivo:** representar a classificação acordada e migrar os arquivos com URLs estáveis.

**Arquivos novos:** `web/data/content-taxonomy.ts`, `web/lib/content-classification.ts`, `web/tests/library.test.cjs`, `web/tests/run-library.cjs` e marcadores `.gitkeep` necessários às pastas editoriais vazias.

**Arquivos existentes:** `web/types/home-book.ts`, `web/types/scientific-article.ts`, `web/types/mdx.d.ts`, `web/data/home-books.ts`, `web/data/library/categories.ts`, `web/data/library/articles.ts`, `web/next.config.ts`, `web/package.json`, `web/app/sitemap.ts` e os Markdown importados pelo cadastro editorial.

**Contrato editorial a adequar junto da migração:** `.agents/skills/b2b-criar-artigo/SKILL.md`, `.agents/skills/b2b-publicar-artigo/SKILL.md` e `editorial/README.md`. Antes de editar as skills, carregar as instruções aplicáveis de criação e escrita de skills.

**Consumidores a adaptar para mostrar nomes em vez de IDs:** `web/components/book-card.tsx`, `web/components/ebook-catalog.tsx`, `web/components/home-hero-slider.tsx`, `web/components/home-library-articles.tsx`, `web/app/ebooks/page.tsx` e `web/app/ebooks/[slug]/page.tsx`.

**Ações:**

1. Inventariar Git, imports, slugs, datas e hashes do corpo dos artigos. Usar como base o acervo registrado no README editorial, sem absorver novos arquivos silenciosamente.
2. Implementar a referência compartilhada, tipos e validação. Adaptar todos os pontos que exibem ou comparam categorias, incluindo o rótulo literal “Micronutrientes” na home.
3. Configurar o formato MDX e seus exports. Acrescentar somente a classificação aprovada a cada Markdown; conferir o corpo preservado após retirar esse bloco.
4. Migrar as pastas conforme o capítulo 3.4 e atualizar os imports na mesma etapa. Criar as categorias vazias nos dois estados e manter os nomes dos arquivos publicados.
5. Aplicar a classificação dos e-books e o nome de apresentação “Vitaminas”, incluindo o título curto de apresentação quando necessário. Preservar slug, amostra, capa, descrição científica, citações do PDF-fonte e dados comerciais do produto. Atualizar somente `updatedAt` dos artigos, na data real de integração, seguindo o capítulo 1.
6. Derivar filtros e categorias públicas da referência oficial; configurar os redirecionamentos e atualizar as rotas temáticas no sitemap.
7. Criar `npm run test:library`, reutilizando o padrão de compilação temporária do runner de testes existente e `node:test`, sem novas dependências.
8. Adequar imediatamente os destinos das duas skills às categorias oficiais e ao export editorial. Permitir na criação somente os metadados de classificação; conferir na publicação a correspondência entre pasta e metadados. Atualizar a descrição da estrutura no README, mantendo os recursos de interface seguintes como pendentes.

**Aceite:** os cadastros rejeitam classificações inválidas; todas as categorias existem em ambos os estados editoriais; não há import quebrado nem slug público individual alterado. As skills já reconhecem os caminhos e metadados migrados. Os metadados não aparecem no corpo, os nomes de categoria são legíveis e os redirecionamentos retornam 308 para destinos 200.

**Verificação:** em `web/`, executar `npm run test:library`, `npm run typecheck` e `npm run build`. Conferir no navegador os e-books e artigos existentes, as categorias novas e seus estados vazios. Registrar a relação de arquivos antes/depois, a preservação do corpo e dos identificadores e o tratamento das datas definido no capítulo 1.

### 4.2. CP-CAT-02: identificação temática nas páginas

**Objetivo:** mostrar categoria e subcategoria nos pontos aprovados, preservando a composição visual.

**Arquivos:** `web/components/library-article-browser.tsx` (novo), `web/types/scientific-article.ts`, `web/components/library-article-card.tsx`, `web/components/library-category-card.tsx`, `web/app/biblioteca/page.tsx`, `web/app/biblioteca/[slug]/page.tsx`, `web/app/biblioteca/artigos/[slug]/page.tsx`, `web/app/ebooks/[slug]/page.tsx` e `web/app/globals.css`.

**Ações:**

1. Exibir subcategorias abaixo da categoria na página do e-book e no cabeçalho do artigo, mantendo a coleção como campo separado.
2. Exibir categoria e subcategorias nos cards de artigos. Os cards de e-books e de categorias permanecem sem subcategorias.
3. Oferecer o filtro por subcategoria na página temática, com recorte fixo da categoria e estado vazio real. Introduzir o tipo de apresentação serializável do capítulo 3.3 já neste primeiro uso do componente cliente.
4. Retirar da apresentação temática o caminho demonstrativo condicionado ao antigo slug `micronutrientes`, sem publicar os artigos de teste.
5. Manter os seis cards de categorias no índice, mesmo sem conteúdo. Preparar a posição do botão geral, ativando seu link junto da página no próximo checkpoint.

**Aceite:** cada posição da interface corresponde ao capítulo 2 do escopo. Filtros mostram somente artigos do recorte correto; não há conteúdo demonstrativo nos estados vazios nem metadados exibidos como texto do artigo.

**Verificação:** `npm run typecheck` e `npm run build`. Inspecionar categoria, card e artigo do mesmo conteúdo em 390, 768 e 1440 px, além das categorias vazias. Validar teclado, foco e ausência de rolagem horizontal da página.

### 4.3. CP-CAT-03: todos os artigos, busca e ordenação

**Objetivo:** disponibilizar a listagem geral definida no escopo.

**Arquivos novos:** `web/app/biblioteca/artigos/page.tsx` e `web/lib/library-browser.ts`.

**Arquivos existentes:** `web/types/scientific-article.ts`, `web/components/library-article-browser.tsx`, `web/components/library-article-card.tsx`, `web/app/biblioteca/page.tsx`, `web/app/sitemap.ts`, `web/app/globals.css` e `web/tests/library.test.cjs`.

**Ações:**

1. Criar a rota estática da listagem geral, consumindo somente artigos aprovados e seus dados serializáveis de apresentação.
2. Implementar as regras de busca, filtros, limpeza e ordenação do capítulo 3.3, reutilizando o componente das categorias.
3. Ativar o botão grande “Visualizar todos os artigos” e o texto “Ou pesquise por categoria” sobre os cards.
4. Definir metadados e canonical da listagem com `createPageMetadata`; incluir sua URL no sitemap quando a indexação de produção estiver habilitada.
5. Manter cada card apontando para o slug individual original. A nova rota não pode capturar ou quebrar `/biblioteca/artigos/[slug]`.

**Aceite:** o estado inicial mostra todo o acervo aprovado em “Mais recentes”. Busca e filtros combinam corretamente, a limpeza restaura o estado inicial e nenhuma correspondência produz uma mensagem clara. As outras ordenações são estáveis e seguem `pt-BR`.

**Verificação:** `npm run test:library`, `npm run typecheck` e `npm run build`. No navegador, percorrer biblioteca, listagem, filtros, artigo individual e retorno; testar desktop e telas estreitas nas larguras do checkpoint anterior.

### 4.4. CP-CAT-04: skills, documentação e validação final

**Objetivo:** fazer o fluxo de criação e publicação produzir a mesma classificação usada na aplicação.

**Arquivos:** `.agents/skills/b2b-criar-artigo/SKILL.md`, `.agents/skills/b2b-publicar-artigo/SKILL.md`, `editorial/README.md` e os documentos desta pasta. Usar as skills de escrita e edição de skills aplicáveis antes de alterar esses arquivos de instrução.

**Ações:**

1. Revisar a criação já adequada na primeira etapa: consulta ao README editorial e à taxonomia, seleção de categoria e subcategorias oficiais e gravação do export no Markdown pendente.
2. Conferir que a exceção para o bloco de classificação não libera ficha técnica ou blocos de processo no corpo.
3. Revisar a publicação: percorrer somente os diretórios oficiais nos dois estados, validar metadados e pasta, preservar a classificação na movimentação e exigir e-book principal válido.
4. Conferir as regras de duplicidade, metadados SEO, datas, versão, processamento de lote e recuperação de falha individual após a adequação.
5. Validar o fluxo com cópia temporária de um artigo existente em `/tmp`, sem novo cadastro aprovado, sem alterar seus identificadores reais e sem produzir conteúdo científico novo. Conferir extração dos metadados, destino e tratamento de classificação inválida.
6. Atualizar o README para refletir somente o que estiver implementado e registrar evidências por checkpoint. O diagnóstico permanece como registro anterior à intervenção.

**Aceite:** as duas skills usam a referência oficial, transportam a classificação pelo próprio arquivo e não dependem da lista antiga de pastas. O ensaio temporário não deixa artigo fictício em pendentes, publicados, listagens ou sitemap.

**Verificação final:** `npm run test:library`, `npm run typecheck`, `npm run build` e `git diff --check`. Aplicar a matriz do capítulo 5 e conferir o escopo do diff. Não executar testes de provedores ou integrações externas como parte deste plano.

## 5. Matriz de validação

Os comandos de implementação rodam em `web/`, salvo `git diff --check`, executado na raiz. `npm run test:library` é um script proposto neste plano e ainda não existe.

| Área | Cenário concreto | Resultado exigido |
| --- | --- | --- |
| Classificação | Categoria desconhecida, subcategoria de outro pai, lista vazia e item repetido | Rejeição explícita antes de listar ou publicar |
| Acervo | Comparar imports, slugs, datas, versões e corpo antes/depois da migração | Corpo, identificadores, `publishedAt`, `reviewedAt` e versão preservados; `updatedAt` segue o capítulo 1 |
| Estado editorial | Arquivo pendente ou fixture fora do cadastro aprovado | Ausente das listagens, rotas públicas geradas e sitemap |
| E-books | Selecionar cada categoria, incluindo uma vazia | Filtro disponível, resultado coerente e estado vazio apropriado |
| Cards | Inspecionar e-book, categoria e artigo | Subcategoria aparece somente no card de artigo |
| Artigo e produto | Abrir as páginas individuais correspondentes | Categoria e subcategorias corretas; corpo e amostra preservados |
| Busca | `magnesio`, `MAGNÉSIO`, espaços externos e termo que aparece somente em tag | Mesmo resultado quando os termos equivalem; consulta por tag funciona |
| Combinação | Categoria Nutrientes e metabolismo, subcategoria Minerais e busca `creatina` | Nenhum resultado, sem escapar do recorte |
| Troca de categoria | Selecionar Minerais e depois mudar para Comportamento alimentar | Subcategoria incompatível é limpa |
| Ordenação | Datas diferentes, datas iguais e títulos com acentos | Data de publicação decrescente por padrão e desempates estáveis |
| Categorias vazias | Abrir os dois temas ainda sem acervo | HTTP 200 e mensagem de ausência de conteúdo, sem demonstrações |
| URLs antigas | Requisitar as três origens do capítulo 3.4 sem seguir redirecionamento | HTTP 308, destino correto e sem cadeia ou loop |
| URLs individuais | Abrir todos os slugs existentes e um inexistente | Conteúdos existentes em 200; inexistente em 404 |
| SEO | Conferir HTML e sitemap nos modos permitidos, sem alterar variáveis reais | Canonical correto, categorias novas e listagem geral; indexação local continua desabilitada |
| Responsividade | 390, 768 e 1440 px; textos longos e múltiplas subcategorias | Sem corte de informação nem rolagem horizontal da página |
| Acessibilidade | Navegar por teclado, alterar filtros e limpar resultados | Rótulos, foco e atualização de contagem acessíveis |

As funções puras terão testes com dados de cenário locais, incluindo empates e termos presentes somente no resumo ou nas tags. As verificações de rotas e interface serão feitas com Playwright e requisições HTTP locais; não criar uma nova dependência de teste sem necessidade.

Registrar evidências em `evidencias/cp-cat-01.md` a `evidencias/cp-cat-04.md`, dentro desta pasta, quando cada etapa for executada. Cada registro deve conter comandos, resultados, rotas, larguras e limitações observadas; não criar resultados antecipados.

## 6. Benefícios, custos e decisões pendentes

A referência compartilhada elimina a necessidade de manter duas classificações independentes. O metadado no artigo reduz o risco de perder a subcategoria entre criação e publicação; a listagem geral acrescenta um caminho de descoberta ao acervo.

O custo concentra-se na migração coordenada dos arquivos e imports, na adaptação dos consumidores de categoria e na validação do carregador MDX. O formato editorial passa a exigir o bloco de classificação e perde a liberdade de usar nomes fora da referência oficial.

Não há decisão de produto aberta. Os caminhos novos, o formato dos metadados e as regras operacionais detalhadas de busca são propostas técnicas deste plano. Cabe ao implementador validá-las, registrar qualquer impedimento real e apresentar a alteração necessária antes de mudar o escopo aprovado.

## 7. Riscos e recuperação

| Risco | Controle e recuperação |
| --- | --- |
| Import quebrado ao mover Markdown | Inventário de origem/destino; movimento e import na mesma etapa; restauração coordenada se a validação falhar |
| Export editorial visível ou falha de parsing | Formato MDX explícito; build de todos os artigos e inspeção do corpo antes de aprovar a migração |
| IDs técnicos aparecendo na interface | Adaptar todos os consumidores encontrados, incluindo hero e rótulos da home; conferir os nomes no navegador |
| Quebra de links antigos | Redirecionamentos exatos, verificados por HTTP, e preservação dos slugs individuais |
| Inclusão de trabalho local alheio | Inventariar Git antes de cada etapa; editar somente os arquivos necessários e preservar alterações preexistentes |
| README ou skills afirmarem recursos ainda ausentes | Atualizar o estado documental somente com evidências locais correspondentes |

Na recuperação, preservar hashes e inventário e desfazer somente as alterações da etapa afetada. Não usar comandos destrutivos sobre a árvore inteira nem restaurar alterações do usuário.

Nenhuma etapa autoriza commit, push, merge, deploy ou alteração externa. Build e navegador locais não comprovam disponibilidade em produção, indexação ou tráfego.
