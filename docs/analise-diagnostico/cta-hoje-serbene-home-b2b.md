# Diagnóstico da referência Hoje para a home B2B Nutris

## Objeto da investigação

Examinar a seção “Hoje” da Ser Bene e o espaço entre Dúvidas frequentes e Canais de contato na home B2B Nutris, antes da adaptação solicitada.

## Contexto

O responsável escolheu inserir um convite ao guia gratuito entre FAQ e Contato. A seção deve conservar a composição do card da referência, adaptar conteúdo e cores à B2B Nutris e usar a escala tipográfica já aplicada aos títulos editoriais da home. A captura enviada na conversa mostra as duas páginas lado a lado.

## Evidências examinadas

- Captura anexada à solicitação, com o FAQ e o Contato B2B à esquerda e a seção “Hoje” da Ser Bene à direita.
- Ser Bene, `src/components/sites/serbene/static-sections.tsx:1028-1120`: texto, container, card, botão, nota e colinas da seção final. `src/app/page.tsx:42-52`: posição entre FAQ e rodapé.
- Ser Bene, `src/app/globals.css:1-25,70-75,837-934,2169-2229`: fontes, dimensões do container e do card e composição da seção. [Página publicada](https://serbene.com/), inspecionada com Playwright: conteúdo, tipografia e dimensões calculadas.
- B2B Nutris, `web/app/page.tsx:230-282`: FAQ seguido diretamente de Contato. `web/components/home-hero-interaction.tsx:47-87`: botão do guia, modal e formulário de captação.
- B2B Nutris, `web/styles/components.css:300-307,817-855,451-510,1214-1218` e `web/styles/tokens.css:5-23,66-80`: fundos, tipografia, cores e escala. A home local foi inspecionada com Playwright.
- B2B Nutris, `web/data/home-books.ts:13-37` e `web/app/ebooks/[slug]/page.tsx:95-107`: identificação do guia gratuito e comportamento da página de produto.

## Estado observado

Na Ser Bene, a seção final contém eyebrow “Hoje”, título em duas linhas com segunda parte em itálico, descrição centralizada, um card com título em itálico e um único item marcado, botão, nota curta e colinas ilustradas na base. O conteúdo fica dentro de `.wrap`, limitado a 1180 px, com preenchimento horizontal de 20 px ou 32 px no desktop. O card fica em um contêiner relativo, tem largura máxima de 390 px, borda lateral de 6 px, cantos assimétricos, leve rotação e sombra. As colinas são quatro caminhos SVG, com borboletas e elementos de voo próprios da Ser Bene. O código usa Playfair Display nos títulos e no card, e Rubik no corpo. A página publicada confirmou o título de 52 px e a largura calculada de 390 px do card no navegador.

Na B2B Nutris, a FAQ termina antes da seção `#contato`, sem seção intermediária. O Playwright confirmou o fundo `rgb(244, 244, 245)` na FAQ e `rgb(250, 250, 250)` no Contato. Os títulos dessas seções usam 52 px, os eyebrows 12 px e a descrição 19 px no estado observado. O CSS reduz o título a 32 px no limite inferior da regra `clamp()` e a descrição a 18 px até 720 px. A fonte editorial é Playfair Display e a de corpo é Inter (`web/app/layout.tsx:1-16,54`). A paleta inclui vinho `#641D24`, oliva `#82845A` e o tom escuro de oliva `#6A6D55` usado no texto editorial.

O botão do hero “Quero meu e-book” abre um modal com `GuideCaptureForm`. A página individual de “Antes da Consulta” identifica o material como gratuito, mas apresenta apenas um aviso e um link para a amostra nessa área. O cadastro local descreve o guia como questionário de pré-atendimento e preparação para nutricionistas.

## Análise

A referência visual depende de uma hierarquia centralizada, do container com largura limitada, de um card com apenas um item e da ilustração na base. Transformar os três temas do guia em três linhas independentes mudaria a estrutura do card solicitado. O conteúdo pode ser representado na mesma estrutura de título, item principal e linha complementar sem atribuir ao material uma função ausente do cadastro. Os elementos de voo e as borboletas dependem de símbolos e animações próprias da página Ser Bene.

A transição FAQ → Contato já existe. A nova seção ocupa esse intervalo sem exigir reordenação das seções atuais. Os valores de título, descrição e eyebrow pedidos pelo responsável correspondem à escala já usada pelos títulos editoriais B2B. “Fira Display” não aparece em nenhum dos dois projetos examinados; ambos declaram Playfair Display como fonte editorial.

## Diagnóstico

A home B2B ainda não apresenta o CTA final entre FAQ e Contato. A Ser Bene fornece uma referência estrutural concreta para esse espaço: container, conteúdo centralizado, card de um item, botão, nota e colinas. A B2B já dispõe da fonte editorial, das cores e do fluxo de captação do guia necessários para adaptar o conteúdo à sua identidade.

## Grau de certeza

Alto para a estrutura das seções, tipografia declarada, dimensões do card e comportamento do botão existente: esses pontos estão demonstrados no código e, em parte, no Playwright. A equivalência visual da adaptação ainda depende de observação após a mudança.

## Pontos ainda não comprovados

- O resultado visual e responsivo da seção B2B, que ainda não existia no estado investigado.
- A entrega externa do guia após a captação, que não foi acionada nesta investigação.
