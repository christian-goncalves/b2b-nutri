---
name: b2b-publicar-artigo
description: "Busca artigos pendentes por categoria, integra um artigo aprovado à biblioteca B2B Nutris, valida a página e o card, e move o Markdown para editorial/publicados."
---

# B2B Nutris | Publicação de artigo na biblioteca

## Objetivo e limites

Integrar artigos editoriais à biblioteca científica da aplicação, gerando a página `/biblioteca/artigos/[slug]` e seus cards na categoria principal e em `/biblioteca/artigos`. Processar um artigo por vez e validar cada um antes de avançar ao próximo. Nesta etapa, “publicar” significa incorporar o artigo à página e à biblioteca no código do checkout atual. Um deploy posterior é independente desta etapa. Não fazer commit, push, merge, deploy, publicação em `main` nem alteração em serviços externos sem pedido explícito e autorização compatível.

Quando o usuário pedir explicitamente todos os artigos pendentes, inventarie uma vez os arquivos Markdown das seis categorias oficiais de `editorial/pendentes/` e processe essa lista completa, em ordem lexicográfica de caminho, um arquivo por vez. Termine todas as etapas e verificações de um artigo antes de começar o próximo, sem solicitar aprovação intermediária do usuário. Não inclua arquivos que apareçam na pasta depois do inventário inicial.

Quando o usuário não indicar um artigo nem pedir explicitamente todos, procure Markdown nas seis categorias oficiais de `editorial/pendentes/`. Se houver exatamente um arquivo, selecione-o. Se houver mais de um, liste os caminhos e pergunte qual processar. Se não houver nenhum, informe que não há artigo pendente. Quando o usuário indicar um caminho ou nome, confirme que corresponde a um arquivo em `editorial/pendentes/`; não escolha outro arquivo por conta própria.

Em um lote, se um artigo não puder ser processado por uma ambiguidade obrigatória ou falhar em uma validação individual, mantenha-o em `editorial/pendentes/`, registre o motivo e continue com os próximos artigos que possam ser processados independentemente. Não interrompa o lote por falha isolada. Interrompa-o somente quando um bloqueio compartilhado impedir a integração ou a validação confiável dos artigos restantes. Ao final, relate os artigos concluídos e os que permaneceram pendentes, com o motivo de cada falha.

## Leitura obrigatória antes da integração

No repositório B2B Nutris, confira o estado Git e preserve todas as alterações existentes. Leia:

- `AGENTS.md` e as instruções aplicáveis em `web/AGENTS.md` antes de editar qualquer arquivo de `web/`.
- `docs/roteiro.md` e `docs/decisoes-implementacao.md`, respeitando os checkpoints ativos.
- `web/types/scientific-article.ts`.
- `web/data/library/articles.ts` e `web/data/home-books.ts`.
- `editorial/README.md`, `web/data/content-taxonomy.ts`, `web/lib/content-classification.ts` e `web/data/library/categories.ts`.
- `web/app/biblioteca/artigos/[slug]/page.tsx` e a página da categoria principal.
- `web/app/biblioteca/artigos/page.tsx`, `web/components/library-article-browser.tsx` e `web/lib/library-browser.ts`.
- `docs/especificacao-seo-aeo.md`.

Consulte a documentação local do Next.js instalado antes de modificar código da aplicação. Reutilize o modelo, a rota, os cards e o Design System existentes. Não crie outra rota, modelo de dados, banco, CMS ou sistema editorial.

## Estado editorial e origem

- O artigo de entrada deve estar em `editorial/pendentes/<categoria>/`, usando somente os IDs oficiais: `comportamento-alimentar`, `nutrientes-e-metabolismo`, `suplementacao-nutricional`, `pratica-e-raciocinio-clinico`, `nutricao-e-condicoes-de-saude` e `gestao-e-desenvolvimento-profissional`. Percorra essas mesmas categorias em `publicados/` para conferir duplicidades.
- Extraia o export `editorial` do próprio Markdown com o parser MDX instalado, conforme `web/tests/library.test.cjs`. Execute `validateContentClassification` e confira que `editorial.category` coincide com o ID da pasta. Rejeite classificação ausente, desconhecida, vazia, repetida ou com subcategoria de outro pai antes de cadastrar ou mover o arquivo. Em conflito real, mantenha o arquivo pendente e registre a correção necessária; em lote, continue os itens independentes e reúna as dúvidas no relato final.
- Preserve a classificação entre pendentes e publicados. Novas subcategorias exigem decisão explícita de Christian e Bianca. Categoria, subcategoria, coleção, formato e tags são conceitos distintos; o artigo pode ter categoria diferente da categoria do e-book principal.
- Antes de integrar, confira `editorial/publicados/` e `web/data/library/articles.ts` para verificar se o artigo já foi publicado ou cadastrado. Não crie um segundo registro para o mesmo artigo. Para atualizar um artigo existente, preserve o `id`, o slug público, a classificação e as datas aplicáveis, salvo alteração de classificação explicitamente autorizada.
- Compare também os artigos das seis categorias oficiais em pendentes: título, resumo, foco clínico, nomes de arquivo, IDs e slugs. Resolva colisões de identificadores e de destino antes de editar; nunca sobrescreva um Markdown existente. Desconte o prefixo de data do arquivo publicado ao comparar nomes, sem derivar novamente sua URL.
- Arquivos em `ebooks/` são fontes editoriais validadas pelo responsável. Para `primaryProductSlug` e `relatedProductSlugs`, associe apenas produtos existentes e publicados em `web/data/home-books.ts`. Use o conteúdo do artigo e as referências para escolher o e-book principal. Se não houver vínculo editorial defensável ou houver mais de uma escolha igualmente plausível, pergunte somente esse vínculo. Não transforme o arquivo `00 - Antes da consulta` em produto se não existir como produto cadastrado.

## Metadados

Preserve os metadados existentes e siga o tipo e o validador atuais. Não invente dados pessoais ou científicos.

- Extraia do Markdown título, resumo e referências. Gere `id` e slug pelas convenções atuais, usando como slug o nome do arquivo e preservando URLs estáveis em atualizações.
- Gere tags relevantes a partir do conteúdo, sem repetição artificial de palavras-chave.
- Para todo artigo novo, preencha `seoTitle` e `seoDescription` explicitamente em `web/data/library/articles.ts`; não dependa de `title` ou `summary` como fallback. `title` é o H1 visível e `summary` é o resumo editorial visível. Mantenha-os separados dos metadados SEO.
- Escreva `seoTitle` claro e fiel ao artigo, em torno de 50-60 caracteres contando espaços e pontuação. Não acrescente `| B2B Nutris` quando o template global já inclui a marca. Confirme a saída final do `<title>` após o template; use `seoTitleIsAbsolute: true` quando for necessário evitar o sufixo automático, se o tipo e a rota atuais oferecerem esse campo. Não encurte nem reescreva o H1 para corrigir apenas o metadado SEO.
- Escreva `seoDescription` específica, em torno de 70-160 caracteres, resumindo o conteúdo e podendo incluir um convite curto, como “Veja como...”. Conte os caracteres incluindo espaços e pontuação. Não copie um resumo editorial longo nem acrescente essa meta description ao corpo visível do artigo.
- Em uma correção apenas de metadados, mantenha o H1, o resumo visível e o corpo do artigo. Confira no HTML local os valores finais de `<title>` e `<meta name="description">` e confirme que o conteúdo visível continua intacto.
- Use `editorialAuthor: "B2B Nutris"` e `editorialStatus: "approved"` para o artigo vindo de `editorial/pendentes/<categoria>/`, que é a fila de artigos finalizados para publicação.
- No primeiro cadastro, use versão `"1"`; defina `reviewedAt` como a data local atual de aprovação, e `publishedAt` e `updatedAt` como a data em que a página entrar na biblioteca da aplicação. Datas devem usar `YYYY-MM-DD`.
- Em atualização técnica, de formatação ou sem efeito científico, preserve `publishedAt`, `reviewedAt` e a versão. Em mudança científica autorizada, incremente a versão inteira em uma unidade e atualize `reviewedAt` e `updatedAt` para a data local atual. Atualize `updatedAt` quando mudar conteúdo público ou metadados públicos. Use a data local em America/Sao_Paulo; uma migração técnica não registra revisão científica.
- Preencha `reviewer` somente quando nome, qualificação ou CRN estiverem explicitamente presentes e autorizados. Não invente revisora, CRN ou qualificação.
- `primaryProductSlug` precisa apontar para um e-book existente e publicado, presente em `ebooks`, a seleção publicada de `web/data/home-books.ts`. Confira também o vínculo editorial pelo conteúdo e pelas referências; o validador não decide afinidade temática. `relatedProductSlugs` pode ficar vazio. Cada referência estruturada precisa de `title` e `citation`; inclua URL apenas quando ela existir e for verificável.
- Pergunte apenas por campos obrigatórios ausentes ou ambiguidades que não possam ser resolvidas a partir do arquivo, do conteúdo validado em `ebooks/` e do código atual. Não pergunte datas, versão inicial, autoria institucional, classificação válida que já esteja no export e corresponda à pasta ou aprovação que decorra da presença do artigo em `editorial/pendentes/`.

## Nome do arquivo em Publicados

Ao publicar um artigo pela primeira vez, mova o Markdown para a mesma categoria em `editorial/publicados/` e nomeie-o como `<publishedAt>-<titulo-normalizado>.md`. Use a data `publishedAt` registrada no artigo, no formato `YYYY-MM-DD`, seguida pelo título completo normalizado em minúsculas, sem acentos e com palavras separadas por hífens. Remova pontuação que não faça parte das palavras. Exemplo: `2026-11-18-vitamina-b1-sinais-de-deficiencia-e-como-investigar-fatores-de-risco-nutricional.md`.

O prefixo representa a primeira data em que o artigo entrou na biblioteca da aplicação, não a data de aprovação nem o dia em que o arquivo foi movido. Se estiver normalizando o nome de um artigo que já foi publicado, use o `publishedAt` preservado no registry. Mantenha `id` e `slug` públicos existentes; o prefixo e o título do arquivo não definem a URL.

Depois da primeira publicação, preserve o caminho, o prefixo de data e o segmento do título em futuras revisões. Não renomeie o arquivo quando o texto, o título público ou outras datas forem atualizados.

## Integração e preservação do texto

Antes de editar cada artigo, registre seus caminhos, hash do Markdown e o estado de seus imports e registro. Use essa base para recuperar somente a integração daquele item, preservando trabalho anterior e artigos já concluídos do lote. Se detectar edição concorrente nos mesmos trechos, preserve-a e avalie se a recuperação confiável continua possível.

1. Leia o Markdown integralmente. Preserve suas afirmações, limites, exemplos e referências. Não reescreva o conteúdo científico como parte da integração.
2. Mapeie `# Título` e `**Resumo:**` aos campos próprios do artigo. A rota atual oculta o H1 e o parágrafo iniciado por `Resumo:` no corpo exibido.
3. Mantenha `## Referências` no Markdown: a rota atual exibe o conteúdo MDX e usa `scientificReferences` para dados estruturados. Também mapeie as mesmas referências para o formato tipado, sem duplicar uma seção visível criada pela aplicação.
4. Cadastre o artigo em `web/data/library/articles.ts`, importando o componente MDX e o export nomeado `editorial` do mesmo arquivo. Use `editorial.category` como `primaryCategory` e `editorial.subcategories` como `subcategories`, sem repetir a classificação manualmente no registry. Preserve os outros artigos e a ordem existente, salvo necessidade técnica comprovada.
5. Confirme que `editorialStatus` é `approved`, que a classificação importada passa pelo validador e corresponde à pasta e que a rota individual e os cards usam o mesmo slug. A página da categoria deve obter o card por `primaryCategory`; a listagem geral deve incluí-lo na busca e nos filtros correspondentes. Confira os nomes de categoria e subcategorias nos dois cards e no cabeçalho individual.
6. Antes de mover o Markdown, execute `npm run test:library`, `npm run typecheck` e `npm run build` em `web/`. Valide a rota individual e os cards na categoria e na listagem geral. Confira a busca, os filtros e os links do artigo. Inspecione o título SEO final, a descrição e o canonical no HTML. Observe o artigo em largura estreita e desktop e registre as larguras. Confira recursos Markdown renderizados, referências e ausência do export visível. Para tabelas, confirme cabeçalhos e células HTML. Verifique foco e ausência de rolagem horizontal global; áreas de rolagem próprias continuam permitidas. Confirmar HTTP ou ausência de erro de importação não comprova validação visual.
7. Somente após essas validações, mova o mesmo Markdown de `editorial/pendentes/<categoria>/` para `editorial/publicados/<mesma-categoria>/<publishedAt>-<titulo-normalizado>.md`. Preserve integralmente seus bytes e confira o hash, o export e a correspondência da pasta. Atualize os imports do componente e dos metadados para o mesmo caminho final. Repita os três comandos e as verificações de rota, cards e metadados do passo anterior antes de concluir o artigo.
8. Se uma validação falhar, recupere somente as alterações daquele item e registre o motivo. Após movimentação, devolva o mesmo arquivo ao caminho pendente original e confira seu hash. Para uma inclusão nova, remova seus imports e registro provisórios para que o pendente não permaneça aprovado nas listagens. Para uma atualização, recupere os imports, registro e arquivo da versão publicada anterior a essa tentativa. Preserve os demais artigos e alterações preexistentes. Confirme que a aplicação voltou ao estado validável antes de continuar o lote. Corrija apenas falhas de integração sem efeito editorial; mudanças científicas exigem revisão editorial do pendente.

Em um lote, considere concluído o checkpoint de cada artigo somente depois da validação final do passo 7. Só então avance ao próximo arquivo da lista. Esse checkpoint é interno ao processamento e não exige confirmação do usuário. Falha de classificação, vínculo ou conteúdo de um item é isolada quando a recuperação mantém a base validável. Falha do parser, da taxonomia ou da compilação que persiste após a recuperação, ou conflito concorrente que impede recuperar com segurança, é bloqueio compartilhado. Nesse caso, interrompa os itens dependentes e registre a evidência, sem atribuir sucesso aos restantes.

Não registre o artigo em um CMS ou planilha. Não inclua PDFs comerciais completos em `web/public/`; o artigo é texto Markdown/MDX local. Não remova, renomeie ou altere outros artigos.

## Relato ao concluir

Para um artigo, informe o título, a categoria, o caminho da página, o card e o arquivo em `editorial/publicados/<categoria>/`. Em um lote, informe esses dados para cada artigo concluído e liste separadamente os que continuam em `editorial/pendentes/<categoria>/` com o motivo. Descreva as verificações locais executadas e seus resultados. Não declare que houve deploy.

## Exemplo de uso

`$b2b-publicar-artigo Publique o artigo pendente sobre ferritina na biblioteca. Valide a página e o card, renomeie pelo publishedAt e mova o Markdown para publicados.`

`$b2b-publicar-artigo Publique todos os artigos pendentes na biblioteca, um por vez, concluindo a validação da página e do card de cada artigo antes de avançar ao próximo.`
