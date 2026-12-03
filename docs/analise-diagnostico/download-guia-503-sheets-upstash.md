# Estado persistente e HTTP 503 no download do guia

## Objeto da investigação

Determinar se o estado do Redis ou o histórico de endereços bloqueia downloads do guia “Antes da Consulta” e localizar o estágio compatível com o HTTP 503 visto em Production.

## Contexto

Dois novos pedidos foram confirmados e receberam a mensagem de entrega. As linhas fornecidas mostram acesso permanente e zero downloads concluídos. A captura da tela mostra “Não foi possível baixar o e-book” e “O serviço está temporariamente indisponível. Tente novamente mais tarde.”

O anexo contém os estados técnicos das duas solicitações. Cada estado tem projeção limpa e um recibo de download ainda incompleto. Os valores de e-mail, identificadores, hashes e tokens não são reproduzidos neste documento.

## Evidências examinadas

- Instruções do projeto: `AGENTS.md`, `docs/roteiro.md`, `docs/decisoes-implementacao.md` e `web/AGENTS.md`.
- Regra vigente do guia: `docs/decisoes-implementacao.md:95-107`.
- Linhas da planilha e estados técnicos: tabela e anexo `Texto colado.txt`, fornecidos pelo responsável nesta conversa.
- Captura da página `b2bnutris.com/guia/baixar`, fornecida pelo responsável nesta conversa.
- Persistência e escolha do armazenamento: `web/lib/guide/runtime.ts:9-37` e `web/lib/guide/store.ts:13-73`.
- Modelo de estado e token: `web/lib/guide/model.ts:13-38`.
- Validação e projeção das abas: `web/lib/guide/projection.ts:17-27`, `91-150` e `152-183`.
- Serviço de cadastro, confirmação e download: `web/lib/guide/service.ts:115-221`.
- Página, erros HTTP e navegador: `web/lib/guide/http.ts:6-47`, `83-125`.
- Rotas: `web/app/guia/baixar/route.ts:1-5` e `web/app/api/guia/baixar/concluido/route.ts:1-5`.
- Limite do formulário e chaves de formulário no Upstash: `web/lib/forms/shared-kv.ts:31-40,77-82` e `web/lib/guide/http.ts:65-81`.
- Testes existentes consultados, sem execução: `web/tests/guide.test.cjs:55-79,141-145,239-256,321-333`.
- Configuração de Production consultada na Vercel com `decrypt=false`: `GUIDE_ENABLED`, `GUIDE_ALLOWED_ORIGIN` e `GUIDE_SHEETS_SOURCE_OF_TRUTH` estão direcionadas a Production; a última tem valor `true`. Os valores de variáveis secretas não foram consultados.
- Console Upstash aberto pelo link fornecido em 01/12/2026. A busca do Data Browser por `b2b-nutri:guide*` não retornou chaves; a lista visível continha chaves com prefixo `b2b-nutri:forms:`.
- Vercel Production: implantação `READY` do projeto `b2b-nutris`, no commit `786973b3c081cfbcf9f3145deecb23e5f3e256b3`.
- Logs de runtime consultados em 01/12/2026 para 23:15-23:30 UTC. A busca de erros nas rotas de download não retornou resultados. A contagem agrupada por rota mostrou `/api/guia`, sem detalhe de execução para `/guia/baixar`.
- Documentação local do Next.js instalado: `web/node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`, que descreve os Route Handlers usando `Request` e `Response` da Web Platform.

## Estado observado

- A planilha fornecida mostra os dois endereços como ativos, com confirmação e entrega aceitas pelo SMTP, acesso permanente e contador zero.
- Cada estado técnico fornecido tem uma solicitação, um acesso sem campo de revogação, `projection: clean` e um recibo com `completed: false`.
- Os horários UTC dos estados correspondem aos horários de Brasília informados na planilha.
- O Production usa `GuideSheetStore`, pois `GUIDE_SHEETS_SOURCE_OF_TRUTH=true`. Esse armazenamento lê e grava o estado do guia nas abas `Guia Estado` e `Guia Antes da Consulta`.
- A captura mostra “Não foi possível baixar o e-book” e “O serviço está temporariamente indisponível. Tente novamente mais tarde.”
- A consulta de erros da Vercel não mostrou falha de runtime para as rotas de download no intervalo consultado. O código do tratamento HTTP não registra a exceção no console.
- A busca do Redis informado não mostrou chave de estado do guia. O código usa esse Redis para coordenar um bloqueio temporário da operação do guia e para limites do formulário.

## Análise

### Estado e limites de acesso

`runtime.ts` seleciona `GuideSheetStore` quando `GUIDE_SHEETS_SOURCE_OF_TRUTH` vale `true`. Nesse caminho, `store.ts:46-73` obtém o bloqueio no Upstash, lê o estado do Sheets e salva alterações no Sheets. O bloqueio usa `SET NX PX 180000` e a rotina tenta removê-lo no fim da operação. Se a aquisição encontrar um bloqueio ocupado, o serviço responde HTTP 409; se o Redis falhar, a exceção não classificada vira HTTP 503.

O fluxo de formulários usa outras chaves, com prefixo `b2b-nutri:forms:`. A contagem por IP é consumida em `capture`, no cadastro, por uma janela de 15 minutos (`http.ts:65-72` e `shared-kv.ts:77-82`). A rota `POST /guia/baixar` não chama essa contagem.

Para um acesso permanente, `service.ts:190-194` verifica se o registro foi revogado. A validade e o limite de três usos aplicam-se apenas ao estado legado em `state.window`. Os estados fornecidos identificam acesso permanente e nenhum uso concluído; não mostram um bloqueio por endereço ou por contador.

O cadastro do mesmo endereço tem cooldown de um minuto e limite de três pedidos por hora (`service.ts:125-129`). Essa regra é executada por `request`, não pelo endpoint de download. Os dois pedidos fornecidos foram aceitos e chegaram à confirmação e à entrega.

A supressão legada da newsletter fica no armazenamento de formulários, mas o fluxo do guia não chama `claim` ou `suppress` para autorizar o PDF (`shared-kv.ts:59-75`, `http.ts:65-81`). O teste existente também cobre confirmação de um pedido do guia após uma supressão antiga (`guide.test.cjs:330-333`).

O armazenamento no Sheets confere a linha agregada, cada solicitação técnica e as linhas visíveis correspondentes (`projection.ts:111-150`). Ausência, duplicidade ou divergência nesses registros pode produzir HTTP 503. A projeção limpa nos estados anexados não aponta essa condição no momento representado pelo anexo.

### Recibo e transmissão do PDF

O GET `/guia/baixar` valida a assinatura do token e entrega a página HTML. O JavaScript gera um recibo e faz POST para a mesma rota. O serviço lê o estado, aplica edições administrativas, valida revogação ou regras legadas, verifica os cabeçalhos da planilha e abre o PDF privado no Blob (`http.ts:99-125`, `service.ts:184-207` e `runtime.ts:28-35`).

Depois de abrir o stream do PDF, `service.download` grava um recibo com `completed: false` e projeta o estado. A rota então cria uma resposta `application/pdf`. O navegador só envia a confirmação a `/api/guia/baixar/concluido` depois que `response.blob()` termina e confere o tamanho declarado (`http.ts:23-31`, `service.ts:210-221`). A planilha conta apenas recibos concluídos (`projection.ts:17-27`).

Um recibo incompleto prova que pelo menos uma tentativa iniciou o registro de recebimento. Se ele pertencer ao clique da captura, o fluxo passou pela validação do acesso, abriu o PDF e salvou o estado. O anexo não inclui horário ou identificador que ligue o recibo ao POST mostrado na captura.

O texto do print coincide com a ramificação que recebe status 503. Uma falha de rede capturada pelo `catch` exibiria “Conexão interrompida”. Uma falha ao ler o Blob exibiria “Transferência interrompida”. Uma falha apenas na confirmação posterior informaria que o navegador recebeu o PDF, mas não confirmou o registro. O código usa mensagens diferentes nesses caminhos.

### Mensagem e diagnóstico de servidor

`failure()` transforma exceções não classificadas em status 503 e em uma mensagem HTML genérica (`http.ts:44-47`). A página de download trata qualquer resposta não OK por status e não consulta o corpo da resposta (`http.ts:19-22`). Portanto, o print identifica o status apresentado ao JavaScript, mas oculta a causa detalhada que o servidor retornou.

Os logs consultados não contêm stack trace ou mensagem para o download. Como o tratamento captura exceções e não as registra, a ausência de erro de runtime não identifica qual dependência ou etapa falhou.

## Hipóteses avaliadas

| Hipótese | Avaliação | Evidência |
|---|---|---|
| Um bloqueio persistente no Redis por e-mail impede esses links permanentes. | Sem suporte no estado atual de Production. | Production seleciona `GuideSheetStore`; a busca no Redis indicado não mostrou estado de guia; links permanentes não consultam o contador legado. |
| Uma supressão antiga de newsletter impede o acesso ao guia. | Descartada pelo fluxo atual. | O cadastro do guia grava seu próprio estado, e o teste existente confirma uma nova autorização após supressão legada. |
| O limite de cadastro do Upstash impede o download. | Descartada para a rota de download. | O limite por IP fica em `capture`; `POST /guia/baixar` não o chama. |
| Um bloqueio concorrente do Upstash pode produzir indisponibilidade. | Possível, sem evidência de ocorrência. | O armazenamento consulta o Redis para o bloqueio; falha de serviço pode virar 503. Um bloqueio ocupado retorna 409 e expira em até 180 segundos. |
| As abas do Sheets estão ausentes ou divergentes. | Possível em geral; não sustentada pelo anexo. | O código converte registros ausentes ou divergentes em 503. Os estados fornecidos indicam projeção limpa e as linhas atuais estão presentes. |
| O PDF não está acessível no Blob. | Enfraquecida para a tentativa que criou o recibo. | O serviço cria o recibo depois de abrir o stream do Blob. O anexo não correlaciona o recibo com o POST que exibiu o erro. |
| O navegador falhou ao ler ou salvar um PDF cuja resposta foi 200. | Não explica o texto mostrado pelo fluxo atual. | O print corresponde à ramificação de status 503, anterior à leitura do Blob. O código apresenta mensagens próprias para leitura incompleta e falha ao iniciar o salvamento. |

## Diagnóstico

Os registros fornecidos não mostram um bloqueio persistente por e-mail no Redis nem uma cota excedida. Production mantém o estado do guia no Sheets. O Redis participa do bloqueio temporário da operação. O contador de cadastro por IP não participa do endpoint de download.

**Inferência forte:** a tela foi exibida pelo caminho que trata uma resposta HTTP 503. O JavaScript substitui a mensagem detalhada do servidor pelo texto genérico de indisponibilidade. Os recibos incompletos mostram tentativas sem confirmação da leitura integral. Se forem os recibos dos cliques mostrados, o servidor validou o acesso, abriu o PDF no Blob e persistiu o recibo antes da falha observada.

A causa exata do 503 permanece inconclusiva. As evidências não permitem correlacionar cada recibo com cada POST nem identificar a exceção que o servidor converteu em 503.

## Grau de certeza

Alto para a ausência de uma cota persistente de downloads Redis no caminho atual de Production e para o mapeamento da mensagem da tela ao status 503. Médio para a etapa alcançada pelas tentativas, pois o recibo incompleto não traz correlação com a requisição do print. Baixo para a causa específica do 503, já que a resposta detalhada e o registro de execução não estão disponíveis.

## Pontos ainda não comprovados

- Se cada recibo incompleto corresponde ao clique que mostrou o erro ou a uma tentativa anterior.
- Qual mensagem e stack trace produziram o status 503 nessa requisição.
- Se o 503 ocorreu ao acessar o bloqueio do Upstash, ao ler ou gravar o Sheets, ao abrir o Blob, ou ao construir/entregar a resposta.
- Se o arquivo chegou integralmente ao navegador; `completed: false` informa apenas que a confirmação de leitura não foi registrada.

O dado que separa essas hipóteses é a requisição `POST /guia/baixar` no painel Network do navegador, com status, corpo da resposta e horário, junto ao resultado de `POST /api/guia/baixar/concluido`, se houver. Esses dados podem ser compartilhados sem token, cookies, e-mail ou URL assinada.
