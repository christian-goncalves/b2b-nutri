# Diagnóstico da página Hotmart de O Olhar Comportamental

## Objeto da investigação

Identificar a origem da diferença visual entre a página de vendas “O Olhar Comportamental na Consulta Nutricional” no Hotmart Pages e o Design System B2B Nutris, e mapear os controles de edição expostos no estado atual do editor.

## Contexto

A página foi gerada no Hotmart Pages a partir de um prompt que definiu as cores `#B289FF` e `#FFED55`. O responsável quer entender os ajustes cromáticos e tipográficos disponíveis na própria interface, tomando o Design System B2B Nutris como referência. A investigação foi somente de leitura. Nenhuma propriedade, texto ou estado de publicação foi alterado.

## Evidências examinadas

- Página do Hotmart Pages aberta no Playwright: `https://editor.pages.hotmart.com/ai/0733e5ea-dfc9-4d85-98c4-28b5de8fd27c`, versão visível `20261205-v0001`.
- Captura visual e árvore de acessibilidade do preview em modo Computador.
- DOM e estilos computados do iframe de preview, lidos por Playwright, incluindo os elementos marcados como editáveis e o script de edição injetado pelo próprio editor.
- Painel de edição do H1 principal, aberto pelo responsável: controles visíveis de estilo, fonte, tamanho, cor do texto e cor do fundo.
- Painel de edição de uma seção, aberto pelo responsável: “Fundo > Cor” com `#101014`, “Efeito > Delay” e “Layout > Espaço interno”, com a opção “Usar para tudo”.
- Seis capturas fornecidas pelo responsável e localizadas na raiz do repositório: `image.png`, `image copy.png`, `image copy 2.png`, `image copy 3.png`, `image copy 4.png` e `image copy 5.png`. Elas mostram os painéis de botão, texto, seção e imagem, além do preview.
- Captura adicional enviada nesta etapa, com o seletor de cor aberto no painel de texto.
- Lista aberta do seletor de fonte no painel: dez opções visíveis.
- `AGENTS.md`, instruções do projeto compartilhadas pelo responsável, `web/AGENTS.md`, `docs/roteiro.md` e `docs/decisoes-implementacao.md`.
- `design-system/README.md:7-26`, `design-system/tokens.css:3-27,65-67` e `design-system/components.css:11-31,97-115,183-190`.
- `web/styles/tokens.css:69` e `web/styles/components.css:303-307,526-527`, para o padrão tipográfico e títulos com trecho em cor secundária.
- Busca local pela referência `Fada Display` e por arquivos de fonte com `fada` no nome. Nenhuma ocorrência ou arquivo correspondente foi localizado fora deste diagnóstico.
- Estado Git observado antes da documentação: `web/app/page.tsx` já tinha alteração local e `sessoes-home.md` já estava não rastreado. Esses itens foram preservados.

## Estado observado

O painel de instruções à esquerda mostra o prompt que originou a página. Nele estão declarados `#B289FF` como cor primária e `#FFED55` como secundária. Há também um campo separado, “Digite o que deseja criar...”, para uma nova instrução. O texto anterior aparece como histórico, não como um campo de edição.

No preview, o corpo usa `#0B0B0E`, o texto principal usa `#F4F4F6` e o texto secundário computado usa `#9E9EA8`. O título principal usa Cabinet Grotesk; a família do texto do corpo é Outfit. Um trecho final do H1 recebe `#B289FF`. O botão de compra usa fundo `#B289FF` e texto `#0B0B0E`. Uma etiqueta usa o amarelo informado no prompt. Há seções com fundo `#101014` e outra com degradê de `#0B0B0E` a `#141419`.

Os links de compra observados no cabeçalho, hero e CTA final usam a URL Hotmart informada pelo responsável. A imagem da capa corresponde à URL de produto fornecida. A imagem da seção de autoria, porém, aponta para uma foto do Unsplash, não para a imagem de autor fornecida. A página observada não apresenta nota de avaliação nem depoimentos.

Com o H1 selecionado, o painel mostra quatro controles de estilo com ícones de negrito, itálico, sublinhado e tachado; um seletor de fonte; tamanho em pixels; “Cor do texto”, exibindo `#F4F4F6`; e “Cor do fundo”, exibindo “Nenhum”. A captura `image copy.png` confirma esses campos junto ao preview. O seletor de fonte lista Arial, Helvetica, Georgia, Verdana, Times New Roman, Roboto, Open Sans, Lato, Montserrat e Poppins.

A captura adicional mostra o seletor aberto no painel “Texto”. O controle apresenta campo HEX (`B289FF`), valores numéricos R (`178`), G (`137`), B (`255`) e A (`100`), além de um seletor visual de matiz/saturação e transparência. O campo de cor do texto e o campo de fundo aparecem ambos com `#B289FF` na captura. A imagem confirma as formas de entrada exibidas, mas não demonstra uma nova cor aplicada ou salva.

As capturas `image.png`, `image copy 2.png` e `image copy 5.png` mostram o painel “Botão”. Em “Estilos”, aparecem quatro campos de cor com valores HEX: cor do texto `#0B0B0E`, cor do fundo `#B289FF`, texto no hover `#0B0B0E` e fundo no hover `#9D6FFF`. O painel também expõe configuração da ação/link e o comportamento de abrir na mesma aba ou em nova aba. Os exemplos exibem a ação “Link Hotmart” e a URL de checkout correspondente.

Com uma seção selecionada, a captura `image copy 3.png` mostra “Fundo” definido como “Cor”, com o valor `#101014`; também mostra “Efeito > Delay” como “Desabilitado” e “Layout > Espaço interno”, com a opção “Usar para tudo” e valores de margem interna. Essa opção está dentro dos controles de espaçamento; a captura não indica que ela afete cores.

A captura `image copy 4.png` mostra o painel “Imagem”: prévia da imagem atual e botão “Trocar imagem”, campo “Endereço da imagem”, descrição, modo de redimensionamento (“Cobrir”), largura, altura e margens. A imagem exibida na página é a foto de um homem do Unsplash. Não aparece nessa captura o seletor de arquivos aberto nem a confirmação de troca.

O script de edição presente no iframe identifica propriedades de estilo por tipo de elemento. Para texto, lista cor, tamanho, peso, decoração, estilo, família tipográfica e fundo. Para CTA, lista cor, tamanho, peso, decoração, estilo, família e fundo. Para seções, lista preenchimento, posição, topo, índice de camada, fundo e opacidade. Para imagens, lista dimensões, ajuste, borda, raios e margens. O script também lista cor e fundo como propriedades de hover. Isso demonstra capacidade de edição por elemento, não um painel de tema global.

O Design System local define vinho `#641D24`, creme `#FAF3EA`, rosa `#EABAB7`, coral `#EF7053`, oliva `#82845A`, amarelo de CTA `#F2C14E`, fundo zinco `#F4F4F5`, branco e rosa claro `#F0D2D0` (`design-system/tokens.css:5-27`). Define Inter para corpo e interface e Playfair Display para títulos (`design-system/tokens.css:65-67`). O padrão de CTA principal usa amarelo, texto vinho e caixa alta (`design-system/components.css:11-30`). Há títulos com trecho em itálico e cor oliva no CSS da aplicação (`web/styles/components.css:303-307,526-527`).

## Análise

As cores roxa, amarela e o fundo escuro da página correspondem às instruções cromáticas visíveis no prompt original. A diferença em relação à identidade B2B Nutris, portanto, é compatível com os valores fornecidos à geração; não há evidência de que o editor tenha substituído cores da marca por conta própria.

O editor expõe edição visual direta por seleção de elementos. As capturas confirmam controles de cor em HEX no botão (texto, fundo e hover), cor do texto/fundo para texto e fundo para seção. O seletor aberto acrescenta entrada HEX, canais RGBA e controles visuais de cor e transparência. Isso confirma que o editor expõe controles de cor detalhados por elemento. Não foi visto um controle global de paleta ou tokens compartilhados; também não foi testada a alteração e persistência de uma nova cor.

A substituição de imagem também está disponível no painel de imagem por “Trocar imagem” e pelo campo “Endereço da imagem”. A captura confirma a disponibilidade do controle, mas não confirma se a URL da imagem de autoria fornecida é aceita ou se a troca foi salva.

O campo de instrução permite iniciar uma nova mensagem, enquanto o prompt anterior aparece como histórico. A tela, por si só, não comprova se reenviar uma instrução regenera a página inteira, altera apenas o elemento selecionado ou preserva edições manuais anteriores.

O seletor de fonte visível não lista Playfair Display, Fada Display, Outfit ou Cabinet Grotesk. O Design System documentado usa Playfair Display, e a busca local não encontrou a família Fada Display. Assim, a aplicação de “Fada Display” a partir das opções apresentadas não está demonstrada. A aplicação de Playfair Display pela lista aberta também não está demonstrada.

O corpo do texto não corresponde integralmente ao conteúdo fornecido. A página acrescenta afirmações como “resolve esse desafio”, “ferramentas testadas e aprovadas” e “recurso definitivo”. A imagem da autora fornecida também não foi usada. Por outro lado, a ausência de avaliação e depoimentos respeita as regras fornecidas.

Não há na interface observada um painel de SQL, banco de dados ou exportação de registros. Isso não prova que uma API ou mecanismo externo de persistência inexista; apenas não demonstra SQL como caminho disponível para esta página.

## Hipóteses avaliadas

- **O editor escolheu por conta própria cores que divergem da marca:** enfraquecida. O prompt visível especifica exatamente as cores primária e secundária usadas na página.
- **A alteração visual precisa passar por um novo prompt:** descartada para os controles observados. O editor apresenta campos diretos para propriedades do elemento selecionado.
- **A lista de fontes permite escolher Playfair Display ou Fada Display:** não sustentada. Nenhuma delas aparece entre as dez opções exibidas.
- **A página está inconsistente com todas as regras de conteúdo:** parcialmente sustentada. Há afirmações sem fonte e a imagem de autoria diverge da fornecida, mas não há nota nem depoimentos inventados.
- **SQL é uma forma comprovada de alterar esta página:** inconclusiva. A interface examinada não mostra SQL nem acesso à persistência interna.

## Diagnóstico

A divergência cromática corresponde às cores explicitamente incluídas no prompt (`#B289FF` e `#FFED55`), combinadas ao tema escuro do resultado. O Hotmart Pages permite edição visual por elemento. As capturas comprovam campos HEX para botão, texto e fundo de seção; o seletor aberto também mostra canais RGBA e ajustes visuais de cor/transparência. Assim, os principais ajustes cromáticos podem ser feitos diretamente na página sem alterar sua estrutura. A captura de imagem também confirma um caminho de troca por URL ou pelo botão “Trocar imagem”. A aplicação, salvamento e abrangência de cada mudança ainda não foram testados.

A lista de fontes disponível no painel inspecionado não contém Playfair Display nem Fada Display. O projeto B2B Nutris documenta Playfair Display como sua fonte de títulos, e não foi encontrada referência local a Fada Display. O prompt anterior não pode ser editado no campo visível, que serve para novas instruções. Os efeitos de reenviar uma nova instrução e a existência de um caminho SQL permanecem sem comprovação.

## Grau de certeza

Alto para os valores HEX e RGBA e os controles visíveis no seletor aberto, os rótulos dos painéis, a propriedade de fundo da seção, o controle de troca de imagem, a paleta computada no preview, o prompt apresentado, os links Hotmart e a ausência de avaliação/depoimentos. Médio para a relação causal entre prompt e todas as escolhas de fundo, pois as instruções textuais de design também descrevem a página como escura e não foi feita uma nova geração. Baixo ou inconclusivo para aplicação/persistência de cores, edição por SQL e efeito de uma nova instrução.

## Pontos ainda não comprovados

- Não foi digitada uma cor nova nem confirmado se fechar o seletor aplica a cor imediatamente ou se há uma etapa separada para salvar.
- Não se confirmou se o painel permite criar ou reutilizar cores globais em outras seções.
- Não foi testada a alteração nem a persistência de cor; as capturas demonstram valores e controles expostos, não uma alteração salva.
- A troca da imagem do autor não foi testada; a captura mostra a imagem atual, o botão “Trocar imagem” e o campo de endereço.
- Não se testou salvar, publicar, regenerar a página nem reenviar prompt. Nenhum desses comandos foi acionado.
- A existência de API, banco de dados ou edição via SQL fora do editor não foi examinada.


Entendi. Você já tinha a lista; eu devia ter apresentado os sete sem os caminhos dos arquivos. Pode copiar esta versão:

| E-book | Páginas | Preço inicial sugerido |
|---|---:|---:|
| Antes da Consulta | 15 | Gratuito — material de entrada |
| O Olhar Comportamental na Consulta Nutricional | 11 | R$ 9,97 |
| Por trás do comportamento alimentar | 11 | R$ 9,97 |
| Da Escuta à Conduta | 12 | R$ 12,97 |
| Guia Visual das Vitaminas | 31 | R$ 12,97 |
| Minerais | 48 | R$ 14,97 |
| Guia de Suplementação na Prática Clínica | 37 | R$ 14,97 |