---
name: b2b-criar-artigo
description: "Cria ou revisa um artigo científico da B2B Nutris a partir de um PDF, confere temas já cobertos em pendentes e publicados, e salva o Markdown em editorial/pendentes por categoria."
---

# B2B Nutris | Criar artigo

## Objetivo

Produzir um artigo por execução, original, claro e útil para nutricionistas e estudantes de Nutrição. A entrega é um único arquivo Markdown com o export de classificação e o texto editorial, sem ficha de cadastro ou documentação de processo.

## Entrada e fonte

1. Use o PDF e o tema indicados pelo usuário. Se o tema não for fornecido, escolha um recorte específico sustentado pelo material e informe a escolha brevemente.
2. Arquivos dentro de `ebooks/` são fontes editoriais validadas pelo responsável. Consulte o conteúdo relevante e cite o título e as páginas usadas. Não trate essa validação como evidência de afirmações que o PDF não sustenta.
3. Consulte fontes científicas adicionais quando solicitado ou quando forem necessárias para sustentar o tema. Diferencie o que vem do PDF do que vem de fontes externas; não invente estudos, dados, URLs ou DOI.
4. Preserve limites das evidências, contexto clínico e cautelas do material. Evite texto genérico, repetição de palavras-chave e cópia extensa do e-book.

Antes de escolher o recorte e redigir, consulte o README editorial e a taxonomia indicados abaixo. Leia os artigos Markdown existentes nas seis categorias oficiais de `editorial/pendentes/` e `editorial/publicados/`. Compare títulos, resumos, foco clínico e conteúdo relevante para identificar temas já cobertos. Se o usuário não indicar tema, escolha no PDF um recorte específico que acrescente cobertura ao conjunto. Se o usuário indicar um tema já coberto, explique a sobreposição e pergunte se deseja um ângulo distinto ou se quer prosseguir mesmo assim. Um mesmo PDF pode sustentar artigos diferentes quando o recorte acrescenta conteúdo próprio.

## Categoria e destino

Leia `editorial/README.md` e `web/data/content-taxonomy.ts`. Escolha uma categoria principal pelo foco do artigo e uma ou mais subcategorias oficiais pertencentes a ela. A categoria pode diferir daquela do PDF ou e-book de origem. Use os IDs da taxonomia, mantendo os nomes de apresentação definidos no README.

As seis pastas oficiais em `editorial/pendentes/` são:

- `comportamento-alimentar/`
- `nutrientes-e-metabolismo/`
- `suplementacao-nutricional/`
- `pratica-e-raciocinio-clinico/`
- `nutricao-e-condicoes-de-saude/`
- `gestao-e-desenvolvimento-profissional/`

Salve em `editorial/pendentes/<categoria>/<slug>.md`. O ID da pasta deve corresponder a `editorial.category`. Use subcategorias centrais ao recorte; tags, coleção e formato são informações distintas. Novas subcategorias dependem de decisão explícita de Christian e Bianca. Se a leitura não resolver uma ambiguidade real, pergunte antes de salvar.

No início do Markdown, grave somente os metadados de classificação, neste formato:

```mdx
export const editorial = {
  category: "nutrientes-e-metabolismo",
  subcategories: ["vitaminas"]
};
```

Antes de concluir, extraia o export com o parser MDX instalado, conforme o padrão de `web/tests/library.test.cjs`, e execute `validateContentClassification` de `web/lib/content-classification.ts`. Confira categoria existente, lista não vazia, ausência de IDs repetidos, pertencimento das subcategorias e igualdade entre pasta e `editorial.category`. Preserve uma linha vazia entre o export e o H1. A aplicação interpreta `.md` como MDX; o export não faz parte do corpo visível.

Não acrescente estado ou bloco de aprovação ao Markdown. Não salve em `editorial/publicados/`, em outros caminhos de `editorial/`, em `web/` ou em `web/public/`. Não altere `.gitignore` e não faça commit.

## Estrutura do Markdown

- `# Título` claro e fiel ao recorte clínico. Ele é o H1 visível do artigo; não o force à faixa de caracteres do título SEO.
- `**Resumo:**` em um parágrafo curto, específico ao artigo. É o resumo editorial visível, não a meta description; não aplique a ele a faixa de caracteres da meta description.
- Resposta ou explicação direta no início.
- Desenvolvimento em seções `##`, com exemplos ou tabelas somente quando ajudarem.
- Conclusão breve, se fizer sentido.
- `## Referências` com o PDF-base, título e páginas utilizadas, e fontes externas efetivamente consultadas. Manter links verificáveis quando disponíveis.

Defina a extensão do corpo pelo que for necessário para responder à questão clínica com cobertura suficiente e respaldo nas fontes. Não imponha uma contagem universal de palavras nem aumente o texto para atingir um número; evite lacunas, repetição e preenchimento.

### Compatibilidade e leitura em telas estreitas

- Use recursos Markdown suportados pela configuração atual do parser da aplicação. Antes de usar sintaxe além do Markdown básico, confira `web/next.config.ts` e as dependências relevantes em `web/package.json`; a extensão `.md` ou `.mdx`, por si só, não comprova suporte a uma extensão Markdown.
- Use tabelas somente quando facilitarem uma comparação. Confirme que a sintaxe será convertida em tabela pelo parser e que o conteúdo continua legível em tela estreita, considerando os estilos existentes.
- Se o suporte ou a leitura não puderem ser confirmados, organize a informação em seções, listas ou parágrafos curtos, preservando o sentido, os limites e as afirmações científicas.
- Esta skill produz o Markdown. Não altere o parser, a configuração, as dependências ou os estilos da aplicação para acomodar um artigo.

Além do export `editorial` com `category` e `subcategories`, não acrescentar outros metadados: ficha técnica, status, revisora, CRN, datas, versão, ID, slug, tags, comentários de processo, checklist ou bloco `Aprofunde o tema`. Mantenha o texto científico depois do export, sem rótulos de classificação duplicados no corpo.

O título, o resumo e as referências podem permanecer no Markdown para leitura editorial. A integração com a aplicação deve conferir o que a rota já renderiza e não duplicar elementos. Hoje a rota remove do corpo o H1 e o parágrafo iniciado por `Resumo:`; as referências continuam como conteúdo visível do artigo e também precisam ser mapeadas para os metadados estruturados.

## Saída

Salve somente o arquivo Markdown na pasta da categoria. Ao terminar, informe o caminho salvo e, se houver, uma pendência científica realmente importante. Não cadastre o artigo na aplicação; essa é a função da skill `b2b-publicar-artigo` quando solicitada.

## Exemplo de uso

`$b2b-criar-artigo Crie um artigo sobre [tema] usando [PDF] e salve em pendentes, na categoria editorial adequada.`
