# Diagnóstico da classificação de e-books e artigos

## Objeto da investigação

Identificar como categorias, pastas editoriais e páginas públicas se relacionam na B2B Nutris, comparando o código atual com a classificação fornecida pela Bianca. Examinar também o acesso ao conjunto de artigos aprovados.

## Contexto

O catálogo de e-books e a biblioteca científica mantêm classificações independentes. Os modelos atuais não representam subcategorias.

A inspeção ocorreu em 28/11/2026, no checkout cuja raiz Git é este projeto. As contagens conferidas em `HEAD` usam o commit `9f87fd8f26bd817c50056f6b42d1f68263bd2d63`; os arquivos correspondentes também foram inspecionados no checkout.

O responsável determinou que as categorias da primeira imagem sejam preservadas e estejam disponíveis mesmo sem conteúdo. Pediu subcategorias na página individual do e-book, preservando a simplicidade de seus cards.

Para a biblioteca, solicitou a mesma estrutura de categorias e a identificação das subcategorias nos cards. Na rodada seguinte da entrevista, definiu as regras abaixo:

| Assunto | Decisão explícita do responsável |
| --- | --- |
| Cards das categorias | Mostrar somente subcategorias que tenham artigos, mantendo as seis categorias disponíveis. |
| Navegação por subcategoria | Filtrar artigos dentro da página da categoria. |
| Vínculo com produto | Manter um e-book associado como requisito para publicar um artigo. |
| Organização editorial | Manter pastas por categoria; registrar subcategorias como metadados. |
| Endereços das categorias | Adotar novos endereços e redirecionar os antigos. Os endereços individuais dos artigos e e-books ficam preservados. |

Na entrevista, aprovou a primeira imagem como lista inicial oficial, com ampliações somente por decisão explícita sua e da Bianca. A seleção inicial de exatamente uma subcategoria recebeu uma anotação posterior concordando com a recomendação de uma ou mais subcategorias. Essa atualização foi explicitada na conversa.

Na rodada sobre enquadramento editorial, o responsável aprovou “Aplicação clínica” e “Mecanismos do comportamento” em Comportamento alimentar. Também aprovou “Pré-atendimento” em Prática e raciocínio clínico. A lista acordada contém, portanto, 30 subcategorias, mantendo as seis categorias originais.

Em orientação posterior de 28/11/2026, o responsável determinou que o nome de apresentação do e-book seja somente “Vitaminas”. O cadastro inspecionado continua com o título “Guia Visual das Vitaminas”.

Na mesma orientação, corrigiu a apresentação das categorias: todos os seis cards aparecem em `/biblioteca`, sem subcategorias nesses cards. As subcategorias aparecem nos cards dos artigos dentro da categoria e na página individual de cada artigo. Essa orientação substitui a decisão intermediária sobre mostrar subcategorias nos cards de categorias registrada na tabela acima.

O responsável acrescentou à descoberta um botão grande com o texto “Visualizar todos os artigos”, abaixo de “Biblioteca científica”. Pediu explorar uma listagem geral com ordenação alfabética ou por categoria e uma alternativa de navegação por categorias.

Na rodada seguinte de 28/11/2026, escolheu a página própria `/biblioteca/artigos`. Em `/biblioteca`, os seis cards continuam abaixo do texto “Ou pesquise por categoria”. Para a listagem geral, aprovou busca em título, resumo e tags combinada com filtros por categoria e subcategoria.

Também definiu “Mais recentes” como ordenação inicial, usando a data de publicação. “Título A-Z” e “Categoria” são alternativas; esta última ordena pelo nome da categoria e, dentro dela, pelo título do artigo. Essas escolhas descrevem o requisito acordado; a implementação permanece ausente no checkout examinado.

Em 28/11/2026, o responsável confirmou o escopo e a classificação inicial dos conteúdos e solicitou o README editorial. A referência da classificação acordada e do enquadramento do acervo está em [editorial/README.md](../../editorial/README.md). Este diagnóstico preserva as evidências da aplicação anterior à adequação.

## Evidências examinadas

- `docs/bianca/images/categorias-e-subcategorias.png`: inspeção visual integral das categorias e dos assuntos associados.
- `docs/bianca/images/categorias-e-formatos.png`: inspeção visual integral das distinções entre categoria, subcategoria, coleção, formato e tags, incluindo os exemplos de produtos.
- Captura anexada à conversa: página de “Da Escuta à Conduta”, com anotação verde solicitando subcategoria abaixo da categoria.
- Capturas posteriores anexadas à conversa: cards dos dois artigos de Comportamento alimentar e cabeçalho da página individual do artigo sobre queixa alimentar. Ambas mostram categoria sem subcategoria.
- `AGENTS.md`, `web/AGENTS.md`, `docs/roteiro.md` e `docs/decisoes-implementacao.md`: limites de investigação, checkpoints e distinção entre estado local e publicação externa.
- `.agents/skills/b2b-criar-artigo/SKILL.md`, lida integralmente: origem, classificação e destino do artigo pendente.
- `.agents/skills/b2b-publicar-artigo/SKILL.md`, lida integralmente: seleção, metadados, integração, validação e movimentação do artigo.
- Modelos, cadastros e consumidores de classificação identificados na tabela da seção seguinte.
- Diretórios `editorial/pendentes/` e `editorial/publicados/`: inventário de pastas e arquivos; imports dos publicados conferidos no cadastro de artigos.
- Oito Markdown de `editorial/publicados/`, lidos integralmente: assuntos predominantes dos artigos, sem revisão de validade científica das fontes externas citadas.
- `ebooks/01 - O Olhar Comportamental na Consulta Nutricional.pdf` e `ebooks/02 - Por trás do comportamento alimentar.pdf`: extração textual com `pdftotext -layout`, incluindo os mapas de investigação, contexto, consequências e estratégias.
- `ebooks/00 - Antes da Consulta.pdf`, páginas 2-9: preparação do atendimento e distinção em relação à anamnese. `ebooks/03 - Da Escuta à Conduta.pdf`, mapas de anamnese, priorização, conduta e acompanhamento: extração textual para identificação dos assuntos.
- Navegador Playwright em `http://localhost:3000`, com viewport de 1440 × 1000: catálogo, filtro de Comportamento alimentar, índice da biblioteca, suas categorias, páginas dos dois e-books citados e artigo de magnésio.
- Verificação posterior com Playwright: `/biblioteca`, `/biblioteca/artigos` e `/biblioteca/comportamento-alimentar` em 1227 × 900; artigo sobre queixa alimentar em 1104 × 918. Os tamanhos foram escolhidos para inspeção e não comprovam o viewport original das capturas.

As contagens de registros e arquivos foram conferidas com `git show HEAD:web/data/home-books.ts`, `git show HEAD:web/data/library/articles.ts` e `git ls-tree -r --name-only HEAD editorial`. A busca de arquivos no checkout confirmou a mesma distribuição editorial.

## Estado observado

### Classificação fornecida nas imagens

A primeira imagem contém seis categorias e 27 subcategorias. A transcrição preserva os nomes visíveis:

| Categoria | Subcategorias |
| --- | --- |
| Comportamento alimentar | Neurociência do comer; Mindful eating; Fome e saciedade; Hábitos alimentares; Regulação emocional |
| Nutrientes e metabolismo | Vitaminas; Minerais; Macronutrientes; Bioquímica e metabolismo |
| Suplementação nutricional | Evidências científicas; Aplicações clínicas; Interações e contraindicações |
| Prática e raciocínio clínico | Anamnese; Avaliação nutricional; Exames laboratoriais; Conduta nutricional; Acompanhamento |
| Nutrição e condições de saúde | Saúde intestinal; Saúde da mulher; Saúde metabólica; Obesidade; Nutrição esportiva |
| Gestão e desenvolvimento profissional | Cursos e formação; Ferramentas digitais; Gestão de consultório; Marketing profissional; Organização e produtividade |

A segunda imagem define formato como o tipo de conteúdo, exemplificado por e-book, artigo e miniaula. Define coleção como agrupamento de produtos relacionados e tags como termos de busca específicos.

Nos exemplos de Comportamento alimentar, a segunda imagem usa “Aplicação clínica” e “Mecanismos do comportamento”. Esses nomes não constam entre as subcategorias dessa categoria na primeira imagem. Para suplementação, o exemplo usa o singular “Aplicação clínica”, enquanto a lista principal contém “Aplicações clínicas”.

### Catálogo, biblioteca e arquivos

| Objeto | Situação observada |
| --- | --- |
| E-books publicados no cadastro local | 7 |
| Opções de categoria do catálogo, além de “Todos” | Comportamento alimentar; Minerais; Prática Clínica; Raciocínio clínico; Suplementação nutricional; Vitaminas |
| Categorias da biblioteca | Comportamento alimentar; Micronutrientes; Suplementação; Prática clínica |
| Artigos cadastrados e arquivos em publicados | 8, distribuídos igualmente entre as quatro categorias atuais |
| Arquivos em pendentes | Nenhum |
| Subpastas de cada estado editorial | `comportamento-alimentar`, `micronutrientes`, `suplementacao`, `pratica-clinica` |
| Campo de subcategoria | Ausente nos modelos de e-book, artigo e categoria |

O catálogo monta suas opções a partir das categorias dos e-books publicados e ordena os nomes alfabeticamente. A biblioteca percorre um cadastro fixo e independente.

O filtro de Comportamento alimentar retornou os dois volumes da coleção Mente Clínica e manteve a URL `/ebooks`. A categoria exibida na página individual do produto é texto, sem link próprio.

As rotas da biblioteca verificadas retornaram HTTP 200 e exibiram os artigos cadastrados em cada categoria. Em `/biblioteca/micronutrientes`, os cards de vitamina B1 e magnésio repetem “Micronutrientes”, sem subcategoria.

O cabeçalho do artigo de magnésio apresenta categoria e tags. As tags não têm uma relação tipada com subcategorias.

`/biblioteca/artigos` retornou HTTP 404. O índice `/biblioteca` retornou HTTP 200 e apresentou somente links para categorias, sem acesso a uma listagem geral. As páginas examinadas não apresentam campos de busca ou controles de ordenação.

### Fontes e consumidores atuais

| Fonte | Responsabilidade demonstrada |
| --- | --- |
| `web/types/home-book.ts:9-32` | `HomeBook.category` é uma string; `collection` e `coverCollection` são campos separados. |
| `web/data/home-books.ts:10-171,184-185` | Registros dos produtos, seleção dos publicados e derivação das opções de categoria. |
| `web/app/ebooks/page.tsx:1-21` e `web/components/ebook-catalog.tsx:7-42` | Entrega do catálogo e filtragem por igualdade do nome da categoria. Existe uma mensagem para filtro sem materiais. |
| `web/components/book-card.tsx:5-20` | Capa, categoria, título, descrição e link do e-book; compartilhado por catálogo e materiais relacionados. |
| `web/app/ebooks/[slug]/page.tsx:12-18,60-79` | Rota individual baseada no slug do produto; categoria seguida por coleção opcional e título. |
| `web/data/library/categories.ts:1-45` | União dos slugs editoriais, títulos, descrições e associações manuais com produtos. |
| `web/types/scientific-article.ts:16-36` | Uma `primaryCategory`, tags, produto principal obrigatório e produtos relacionados. |
| `web/data/library/articles.ts:3-10,13-265,267-311` | Imports explícitos dos Markdown, metadados, validação e seleção dos artigos por categoria. |
| `web/data/library/articles.ts:300-311` | `getApprovedArticles` retorna o conjunto aprovado na ordem do cadastro; `getArticlesForCategory` filtra esse conjunto. Não há busca textual ou ordenação nessas funções. |
| `web/app/biblioteca/page.tsx:26-29` e `web/components/library-category-card.tsx:4-15` | Índice com um card por categoria cadastrada, descrição e link “EXPLORAR TEMA”. |
| `web/app/biblioteca/[slug]/page.tsx:13-49,68-103` | Rotas de categoria, seleção dos artigos, estado vazio e e-books relacionados por lista manual. Há uma demonstração condicional vinculada ao slug `micronutrientes`. |
| `web/components/library-article-card.tsx:20-40` | Card de artigo com categoria principal, título, resumo, data e link. |
| `web/app/biblioteca/artigos/[slug]/page.tsx:76-141` | Categoria no cabeçalho, breadcrumb e `articleSection` dos dados estruturados; tags visíveis separadamente. |
| `web/app/sitemap.ts:7-23` | URLs das categorias e dos conteúdos individuais, condicionadas à indexação de produção. |
| `web/components/home-hero-slider.tsx:145,158` | A home usa coleção quando presente e categoria como alternativa. |
| `web/components/home-library-articles.tsx:53,65` | A home contém rótulos escritos diretamente, incluindo “Micronutrientes”. As imagens dos artigos são arquivos estáticos. |
| `.agents/skills/b2b-criar-artigo/SKILL.md:21-32,52` | Classificação por uma das quatro pastas atuais; o Markdown não recebe categoria ou metadados de cadastro. |
| `.agents/skills/b2b-publicar-artigo/SKILL.md:12-14,34-37,53,58-74` | Busca nas quatro pastas, categoria derivada do caminho, produto principal obrigatório e preservação dos identificadores públicos. |

### Funcionamento editorial

A skill de criação produz um artigo Markdown a partir de um PDF e o salva em pendentes. Ela consulta pendentes e publicados para verificar sobreposição temática e classifica pelo foco do artigo.

A skill de publicação cadastra o artigo manualmente em `web/data/library/articles.ts`. Depois das validações locais, move o arquivo para publicados e atualiza seu import.

O cadastro exige que `primaryProductSlug` corresponda a um e-book publicado localmente. O validador verifica essa existência em `web/data/library/articles.ts:281-283`. A skill também exige vínculo editorial defensável com o produto.

“Publicado”, nesse fluxo, significa integrado à aplicação local. A skill distingue essa operação de commit, push e deploy.

## Análise

### Categorias com níveis diferentes de abrangência

O catálogo usa “Vitaminas” e “Minerais” como categorias. Na classificação da Bianca, ambos são subcategorias de “Nutrientes e metabolismo”. Portanto, a coincidência na quantidade de opções não indica correspondência entre as classificações.

“Prática Clínica” e “Raciocínio clínico” aparecem separados nos produtos. A imagem os reúne sob “Prática e raciocínio clínico”. A biblioteca já agrupa temas de prática e raciocínio, porém usa outro nome e outro identificador.

“Nutrição e condições de saúde” e “Gestão e desenvolvimento profissional” não têm registros próprios nos cadastros atuais. O catálogo também não mantém opções independentes da existência de produtos.

### Classificação editorial e associação comercial

O artigo recebe sua categoria da pasta editorial, enquanto o produto mantém uma string independente. A associação por `primaryProductSlug` não exige igualdade entre essas duas classificações.

As próprias categorias editoriais podem relacionar produtos de outros agrupamentos. “Prática clínica”, por exemplo, inclui “O Olhar Comportamental na Consulta Nutricional” na lista de materiais relacionados.

Assim, o e-book de origem e o assunto principal do artigo têm papéis diferentes. Essa separação é compatível com a regra da skill de criação que classifica pelo foco do artigo.

O requisito de produto principal também limita a publicação de artigos sem material comercial correspondente. Isso é uma condição do fluxo atual, independentemente da adoção das categorias novas.

### Pastas, nomes e endereços

Os Markdown publicados entram na aplicação por imports explícitos. Criar uma pasta ou mover um arquivo, isoladamente, não cadastra um artigo; mover sem atualizar o import rompe a referência ao conteúdo.

A URL individual do e-book usa `book.slug`; a do artigo usa `article.slug`. Nenhuma dessas URLs deriva da categoria ou do nome atual do arquivo publicado.

Nas páginas de categoria, o slug faz parte do cadastro, da rota estática, dos breadcrumbs e do sitemap. Retirar um slug desse cadastro elimina sua resolução pela rota existente.

`web/next.config.ts` não define redirecionamentos. Os redirecionamentos de `web/vercel.json` tratam domínios, sem mapear os endereços atuais de categorias para outros nomes.

### Informações ausentes

Os componentes exibem os dados disponíveis nos respectivos modelos. A ausência de subcategorias na interface decorre da ausência desse conceito nos cadastros e no fluxo editorial examinados.

Os exemplos adicionais da segunda imagem não demonstram equivalência com as subcategorias da primeira. O responsável autorizou sua incorporação à lista editorial na entrevista, conforme registrado no contexto.

A classificação inicial dos conteúdos está registrada no README editorial indicado no contexto. A adequação de nomes como “Neurociência do comer” exige evidência do assunto efetivamente desenvolvido; o título comercial isolado não comprova essa correspondência.

### Assuntos dos conteúdos existentes

Os artigos de Comportamento alimentar investigam queixas e consequências do comer em diferentes contextos. Fome, emoções e rotina aparecem como dimensões dessa investigação, sem um recorte exclusivo em uma delas.

Os mapas dos volumes Mente Clínica também abordam interpretação de relatos, hipóteses, prioridades e estratégias. Essa abrangência sustenta a correspondência editorial com os nomes adicionais aprovados pelo responsável.

O guia de pré-atendimento afirma que o questionário não substitui a anamnese. O artigo correspondente repete essa distinção e centra o texto na preparação da conversa clínica.

Os artigos de vitamina B1 e magnésio têm como assuntos centrais uma vitamina e um mineral, respectivamente. Os de creatina e probióticos/prebióticos avaliam aplicações e cuidados da suplementação.

O artigo sobre priorização trata da construção da conduta nutricional. As possíveis correspondências com subcategorias são classificações editoriais; a leitura temática não representa revisão científica dos artigos.

### Acesso ao conjunto de artigos

O cadastro já disponibiliza o conjunto completo de artigos aprovados por meio de `getApprovedArticles`. O índice da biblioteca, entretanto, consome somente o cadastro de categorias.

A árvore de arquivos tem `web/app/biblioteca/artigos/[slug]/page.tsx`, mas não tem `web/app/biblioteca/artigos/page.tsx`. A rota individual de artigo e a listagem geral são destinos distintos; a presença da primeira não disponibiliza a segunda.

As capturas e o navegador confirmam a navegação por categoria e por artigo individual. A falta de uma visão geral decorre da ausência de uma página consumindo esse conjunto como listagem pública.

## Diagnóstico

A aplicação mantém duas classificações independentes: nomes livres de categoria nos e-books e um cadastro editorial com slugs próprios na biblioteca. As skills e as pastas seguem esse segundo cadastro.

O modelo da Bianca acrescenta uma hierarquia de categoria e subcategoria e amplia a abrangência temática. Essa hierarquia ainda não está representada no código nem nas skills examinadas.

As diferenças visíveis entre catálogo, biblioteca e páginas individuais são consequência desses cadastros e consumidores distintos. A anotação da captura indica uma informação desejada que o modelo atual ainda não contém.

Também não existe uma listagem pública geral de artigos nas rotas examinadas. Os dados aprovados estão disponíveis no cadastro, mas o índice atual oferece navegação somente pelas categorias.

## Grau de certeza

Alto para o funcionamento local descrito: os modelos, imports, skills e consumidores foram lidos, e as rotas e o filtro foram reproduzidos no navegador.

O enquadramento inicial dos conteúdos é uma decisão editorial aprovada pelo responsável. A leitura temática que o sustenta não constitui revisão da validade científica das fontes citadas.

## Pontos ainda não comprovados

- A correspondência entre este estado local e produção. Deploy, indexação e tráfego não foram examinados.
