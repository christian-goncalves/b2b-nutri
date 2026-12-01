# Diagnóstico da mensagem de indisponibilidade no pedido do guia em Production

## Objeto da investigação

Identificar por que o formulário “Quero o meu e-book” mostra “O serviço está indisponível no momento. Tente novamente mais tarde.” em Production, embora o fluxo funcione localmente.

## Contexto

O formulário da página inicial solicita o guia “Antes da Consulta”. O responsável relatou que a execução local consegue validar o fluxo de e-mail, enquanto o domínio publicado apresenta a mensagem de indisponibilidade.

## Evidências examinadas

- Relato do responsável nesta conversa: a mensagem aparece no fluxo do e-book em Production, enquanto a validação local funciona.
- Implantação Production consultada na Vercel em 30/11/2026: domínio `b2bnutris.com`, estado `READY`, implantação `dpl_rBcdjUkUBjcyfoQcU5Uu4RPep1Uo`, commit `cd84c99a0f77f86e82f684fdab343d3c04189de4`.
- Variáveis do projeto Vercel consultadas em 30/11/2026 com `decrypt=false`: a resposta listou 17 variáveis direcionadas a Production e `hiddenProductionEnvCount` igual a zero. A lista não contém `GUIDE_ENABLED`, `GUIDE_ALLOWED_ORIGIN`, `GUIDE_BLOB_PATH` nem `GUIDE_SHEETS_SOURCE_OF_TRUTH`.
- Consulta das chaves de `web/.env.local`, sem exibir valores: `GUIDE_ENABLED`, `GUIDE_ALLOWED_ORIGIN`, `GUIDE_BLOB_PATH` e `GUIDE_SHEETS_SOURCE_OF_TRUTH` estão definidas localmente.
- `web/components/guide-capture-form.tsx:18-34`: o navegador envia um `POST` para `/api/guia` e exibe o campo `error` retornado pela API.
- `web/app/api/guia/route.ts:1-4`: `POST /api/guia` delega o pedido ao método `capture` no runtime Node.js.
- `web/lib/guide/http.ts:21-28,42-49`: erros não classificados como `GuideError` recebem status 503 e a mensagem genérica observada. `capture` chama `sameOrigin` antes de validar o corpo, e `sameOrigin` chama `guideSettings`.
- `web/lib/guide/runtime.ts:9-17`: `guideSettings` exige `GUIDE_ENABLED=true`; depois exige origem, segredo com pelo menos 32 caracteres e caminho do PDF. Sem `GUIDE_TOKEN_SECRET`, o código tenta usar `FORMS_UNSUBSCRIBE_SECRET`.
- `web/lib/guide/runtime.ts:19-37`, `web/lib/guide/service.ts:101-136` e `web/lib/guide/email.ts:6-30`: a criação do serviço, as verificações de Redis, Sheets e PDF e o envio SMTP ocorrem depois da validação inicial de `guideSettings`.
- Erros de runtime da Vercel consultados para `/api/guia` nas últimas 24 horas: nenhum resultado. A consulta de logs de Production para avisos e erros nos 30 minutos anteriores também não encontrou registros.

## Estado observado

O ambiente local contém as chaves de ativação, origem, caminho do arquivo e seleção do armazenamento do guia. A consulta de Production não encontrou essas quatro variáveis entre as configurações direcionadas a esse ambiente.

O formulário apresenta a mensagem retornada pela API sem substituí-la por outra mensagem quando a resposta contém `error`. O backend converte uma exceção inesperada em resposta JSON com status 503 e o texto relatado.

A configuração SMTP da aplicação fica em `LARK_SMTP_USER` e `LARK_SMTP_PASSWORD`. Essas variáveis constam na lista de Production como segredos, mas a consulta não revelou seus valores. A consulta não testou autenticação SMTP nem fez envio de mensagem.

## Análise

O primeiro passo de `capture` compara a origem da requisição com o resultado de `guideSettings`. Essa função lança uma exceção comum quando `GUIDE_ENABLED` não é exatamente `true`. A exceção ocorre antes da verificação de origem, do rate limit, do acesso ao Redis, do Sheets, do Blob e do SMTP.

A ausência de `GUIDE_ENABLED` na lista de Production satisfaz a condição de falha da implementação publicada. Como a exceção não é um `GuideError`, `failure` devolve status 503 e a mensagem genérica exibida pelo formulário. A ausência de `GUIDE_ALLOWED_ORIGIN` e `GUIDE_BLOB_PATH` também impediria a inicialização após a ativação, mesmo que `GUIDE_ENABLED` fosse definido.

A lista de Production inclui variáveis de SMTP, Redis e Google Sheets, mas sua presença não comprova que os valores sejam válidos nem que os provedores estejam acessíveis. Esses serviços não são alcançados pela execução que falha na checagem inicial do guia. A ausência de `GUIDE_SHEETS_SOURCE_OF_TRUTH` faz o código selecionar o armazenamento legado de estado em Redis, pois a condição em `web/lib/guide/runtime.ts:24` só escolhe Sheets quando o valor é exatamente `true`. Essa diferença não causa o 503 observado. Os registros de runtime consultados não contradizem a conclusão: a implementação captura a exceção e devolve uma resposta HTTP 503, sem exigir uma falha de runtime não tratada.

## Hipóteses avaliadas

- **Configuração específica do guia ausente em Production: confirmada como causa do erro observado.** A variável de ativação não consta na configuração de Production, e o código lança a exceção que produz o status e a mensagem relatados.
- **Falha de autenticação SMTP: descartada como causa imediata desta mensagem.** O código ainda não instancia o transporte SMTP quando `guideSettings` falha. A validade das credenciais SMTP permanece desconhecida.
- **Falha de Redis, Google Sheets ou Blob: descartada como causa imediata desta mensagem.** Essas integrações são chamadas depois da validação inicial que falha. Seu funcionamento independente não foi testado nesta investigação.
- **Uso de Redis como armazenamento operacional em Production: confirmado como diferença de configuração, sem relação causal com este 503.** A variável de seleção do Sheets não consta na lista de Production, e o código escolhe Redis quando ela não vale `true`.
- **Limite de solicitações ou origem recusada: sem suporte para explicar esta resposta.** Esses caminhos retornam erros `GuideError` com mensagens próprias, enquanto a resposta relatada corresponde ao tratamento de uma exceção não classificada.

## Diagnóstico

O fluxo publicado retorna indisponibilidade porque a configuração exigida para habilitar o guia não está presente no ambiente Production da Vercel. `GUIDE_ENABLED` ausente faz `guideSettings` lançar uma exceção antes de qualquer acesso ao SMTP, Redis, Sheets ou Blob. O backend converte essa exceção em status 503 e na mensagem vista pelo responsável.

`GUIDE_ALLOWED_ORIGIN` e `GUIDE_BLOB_PATH` também não aparecem na configuração consultada e são requisitos adicionais da mesma função. `GUIDE_SHEETS_SOURCE_OF_TRUTH` também está ausente, portanto Production seleciona Redis para o estado operacional, ao contrário do ambiente local consultado. Essa diferença não gera a mensagem observada. A diferença que a explica está demonstrada na configuração de ativação do guia. Este diagnóstico não identifica uma falha do serviço SMTP.

## Grau de certeza

Alto para a origem da resposta observada: a ausência da variável de ativação em Production foi verificada na Vercel, e a sequência do código produz a mensagem relatada antes de executar qualquer integração externa.

## Pontos ainda não comprovados

- Se as credenciais SMTP de Production são válidas e conseguem autenticar no Lark Mail.
- Se o segredo usado como alternativa a `GUIDE_TOKEN_SECRET` tem pelo menos 32 caracteres.
- Se Redis, Google Sheets e o PDF privado no Blob estão acessíveis à implantação atual.
- Se a mensagem relatada veio de uma requisição incluída nas janelas de logs consultadas. Não houve envio de formulário nesta análise.
