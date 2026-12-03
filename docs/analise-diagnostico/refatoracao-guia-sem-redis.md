# Dependências do fluxo do guia sem Redis

## Objeto da investigação

Mapear como o fluxo do guia “Antes da Consulta” depende atualmente do Upstash Redis e identificar os componentes e comportamentos que seriam afetados por sua retirada, preservando o envio de e-mail e downloads repetidos.

## Contexto

O responsável decidiu redesenhar o fluxo do guia para deixar de depender do Redis. O fluxo deve continuar solicitando e confirmando o endereço por e-mail, enviar o link do PDF e permitir downloads repetidos. O envio pelo endereço de contato da B2B Nutris também precisa continuar funcionando. Esta análise não altera código nem serviços externos.

As decisões atuais do guia também determinam links novos sem expiração automática, possibilidade de encaminhamento, revogação administrativa, compatibilidade dos links antigos, contagem de downloads concluídos associada ao e-mail de origem e confirmação idempotente do recebimento pelo navegador (`docs/decisoes-implementacao.md:99-107`).

## Evidências examinadas

- Instruções e checkpoints do projeto: `AGENTS.md`, `docs/roteiro.md`, `docs/decisoes-implementacao.md` e `web/AGENTS.md`.
- Decisões atuais do fluxo do guia: `docs/decisoes-implementacao.md:99-107`.
- Configuração e seleção de armazenamento: `web/.env.example:10-28` e `web/lib/guide/runtime.ts:9-37`.
- Adaptadores de estado e bloqueio: `web/lib/guide/store.ts:1-74`.
- Modelo de token, acesso e recibos: `web/lib/guide/model.ts:13-38`.
- Regras de solicitação, confirmação, download, conclusão e descadastro: `web/lib/guide/service.ts:115-230`.
- Projeção de estado para as abas do Sheets: `web/lib/guide/projection.ts:4-27,91-183`.
- Rotas e resposta ao navegador: `web/app/api/guia/route.ts:1-4`, `web/app/guia/confirmar/route.ts:1-5`, `web/app/guia/baixar/route.ts:1-5`, `web/app/guia/descadastrar/route.ts`, `web/app/api/guia/baixar/concluido/route.ts:1-5` e `web/lib/guide/http.ts:1-125`.
- Envio de e-mail do guia e configuração SMTP: `web/lib/guide/email.ts:1-28`, `web/lib/forms/email.ts:13-29` e `web/.env.example:1-8,20-28`.
- Usos compartilhados de Redis em formulários: `web/lib/forms/shared-kv.ts:3-82`, `web/lib/forms/handler.ts:22-125` e `web/app/api/newsletter/unsubscribe/route.ts:16-27`.
- Rotas de contato e newsletter: `web/app/api/contato/route.ts:1-6` e `web/app/api/newsletter/route.ts`.
- Mapa anterior do erro 503 e evidências de Production consultadas em 01/12/2026: `docs/analise-diagnostico/download-guia-503-sheets-upstash.md`.
- Estado do checkout observado antes da redação: branch `redesign-home`; havia alterações preexistentes em `.agents/skills/landing-page-design/SKILL.md`, `sessoes-home.md` e no diagnóstico anterior. Nenhum deles foi alterado nesta investigação.

## Estado observado

- `guideService()` valida a configuração do guia e chama `upstashConfig()` antes de selecionar o adaptador de estado (`runtime.ts:19-24`). A seleção de Sheets não remove a exigência de Redis.
- No modo Sheets, `GuideSheetStore` usa Redis para um lock por endereço, com validade de 180 segundos, e lê ou grava o estado operacional nas abas do Google Sheets (`store.ts:46-73`). O modo legado usa Redis também para guardar o estado (`store.ts:13-43`).
- O fluxo de captura usa o rate limit compartilhado do Upstash, limitado a cinco pedidos por IP em uma janela de 15 minutos (`http.ts:65-81`; `shared-kv.ts:77-82`).
- Solicitação, confirmação, download, confirmação de recebimento e descadastro do guia entram em operações `exclusive` (`service.ts:115-230`).
- Links permanentes são representados em `state.accesses`; a revogação bloqueia o acesso. Validade e cota de três downloads são verificadas apenas para links legados em `state.window` (`service.ts:184-205`).
- O modelo guarda recibos de download no estado do guia. O navegador envia a confirmação depois de ler o corpo completo da resposta; a projeção contabiliza recibos concluídos (`http.ts:23-31`, `service.ts:210-221`, `projection.ts:17-27`).
- Os links são assinados com segredo servidor e incluem o hash do endereço e um identificador de acesso. O estado persistido contém o hash do token de confirmação, não o token em claro (`model.ts:25-38`, `service.ts:133-136`).
- O fluxo de e-mail do guia usa o transporte SMTP compartilhado. O módulo SMTP é configurado por credenciais próprias, enquanto o módulo do PDF lê e transmite o arquivo privado pelo Vercel Blob (`email.ts:6-27`, `forms/email.ts:13-29`, `runtime.ts:28-35`).
- O endpoint de contato usa Redis para rate limit, claim/idempotência e conclusão do processamento, mas envia a notificação e a confirmação ao visitante por SMTP (`handler.ts:46-48,67-74,98-120`; `forms/email.ts:57-84`). O endpoint de descadastro da newsletter também usa Redis para manter supressão (`unsubscribe/route.ts:16-27`).
- O roteiro do CP-05 ainda define rate limit com armazenamento compartilhado e registra critérios de idempotência e proteção contra abuso. A decisão posterior do guia altera o comportamento de acesso ao PDF, mas não revoga esses requisitos gerais (`docs/roteiro.md`, seção CP-05; `docs/decisoes-implementacao.md:99-107`).

## Análise

### Dependência direta no guia

Remover somente `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN` deixa a chamada a `upstashConfig()` sem configuração. A construção do serviço falha antes de chegar ao Sheets, ao Blob ou ao SMTP. Nos handlers do guia, a exceção não classificada é convertida em HTTP 503 (`runtime.ts:19-24`, `shared-kv.ts:14-18`, `http.ts:44-47,107-125`). Portanto, apagar as variáveis não desacopla o fluxo: interrompe operações que as rotas precisam executar.

O uso do Redis no caminho Sheets não guarda a quota dos links permanentes. Ele serializa operações por endereço. A captura usa ainda uma chave distinta para limitar pedidos por IP. Assim, o Redis pode participar de uma falha operacional no download, mas remover sua configuração não corrige uma causa de 503; torna a ausência da dependência uma falha certa.

### Estado, acesso e registros

O estado atual do guia no modo Sheets é uma combinação de `Guia Estado` e `Guia Antes da Consulta`. O primeiro mantém o estado técnico e recibos; a segunda recebe a projeção administrativa. A projeção verifica correspondência de IDs e bloqueia estados inconsistentes (`projection.ts:91-183`). A contagem associada ao endereço é derivada dos recibos concluídos, não do contador de limite Redis (`projection.ts:17-27`).

O lock no Redis protege a sequência de leitura, alteração e gravação desse estado. As operações podem atualizar os mesmos dados em execuções diferentes: novos pedidos, confirmação, revogação administrativa, download e recibo concluído. As operações no Sheets são múltiplas leituras e gravações, não uma transação conjunta (`store.ts:58-73`, `projection.ts:111-180`). **Inferência:** retirar o lock sem uma coordenação substituta permite que duas operações concorrentes leiam o mesmo estado e que uma gravação sobrescreva alterações da outra. O impacto concreto depende da concorrência real e não foi medido nesta análise.

A remoção da quota de downloads para links novos é compatível com o estado permanente já modelado. Não se deve interpretar isso como remoção automática de validade e quota de registros antigos: o modelo ainda distingue `accesses` permanentes de `window` legado, e o código mantém a expiração e o máximo de três usos para este último (`service.ts:190-205`).

### E-mail de contato e outros consumidores

O transporte SMTP e o Redis são dependências independentes. A configuração SMTP própria pode continuar enviando mensagens mesmo que o fluxo do guia deixe de usar Redis. Porém, a rota de contato compartilha o módulo Redis para rate limit e idempotência antes de persistir no Sheets e enviar os e-mails. Retirar Redis da aplicação inteira, sem alterar esse trecho, faria o handler retornar indisponibilidade antes do envio. A supressão da newsletter também depende do armazenamento atual.

Assim, “manter o e-mail de contato” é tecnicamente distinto de “manter intacto o processamento do formulário de contato”. O primeiro depende do SMTP; o segundo também depende hoje do Redis para controles e estado operacional. A análise não presume a retirada desses controles nem que eles sejam dispensáveis.

### Erro 503 observado

O relatório anterior registrou uma consulta à configuração de Production em que `GUIDE_SHEETS_SOURCE_OF_TRUTH=true`, mas não correlacionou o erro específico da captura com uma falha de Redis. Também registrou que o tratamento do download converte exceções não classificadas em 503 e não expõe o erro detalhado ao navegador (`download-guia-503-sheets-upstash.md`). O estado da Vercel e os logs não foram consultados novamente nesta etapa.

O print e os registros de teste previamente fornecidos sustentam que houve resposta de indisponibilidade e recibo sem confirmação completa, mas não identificam a exceção responsável. Remover Redis não elimina as demais dependências necessárias ao pedido, confirmação, leitura do Sheets, acesso ao Blob, gravação de recibo e envio SMTP.

## Hipóteses avaliadas

| Hipótese | Avaliação | Evidência |
|---|---|---|
| Apagar as variáveis do Upstash fará o download funcionar sem Redis. | Refutada pelo fluxo atual. | `guideService()` exige a configuração antes de selecionar o armazenamento no Sheets; os handlers convertem a falha em 503. |
| O Redis guarda a cota de downloads dos links permanentes. | Refutada no caminho atual de Production consultado anteriormente. | A contagem é calculada a partir de recibos no estado do Sheets; o limite aplica-se ao estado legado. |
| Manter SMTP permite retirar Redis de todo o formulário de contato sem outras mudanças. | Refutada pelo código atual. | A rota chama rate limit e claim Redis antes de persistir e enviar e-mail. SMTP, isoladamente, não depende do Redis. |
| Uma falha no lock Redis pode explicar um 503 de download. | Possível, sem confirmação para a requisição mostrada. | O download executa `exclusive` e uma falha de integração vira 503 genérico; os logs anteriores não identificaram a exceção. |

## Diagnóstico

Redis não é o armazenamento de limite dos links permanentes do guia no modo Sheets observado, mas continua acoplado ao runtime como lock distribuído, e também fornece o rate limit da captura. A simples remoção da conexão ou das variáveis não atende ao objetivo: ela fará as rotas do guia falharem, inclusive quando os dados estiverem no Sheets e o PDF estiver disponível no Blob.

O envio pelo endereço de contato pode ser mantido no SMTP sem Redis. A rota completa do formulário de contato, contudo, ainda depende de Redis para rate limit e idempotência. A retirada global do Upstash afetaria essa rota e a supressão da newsletter; a retirada restrita ao guia não exige remover a configuração SMTP nem alterar a entrega de e-mail.

Para downloads repetidos, o código já reconhece acesso permanente sem cota e guarda a métrica de recebimento no estado do Sheets. A dependência técnica restante a resolver para o guia é a coordenação entre operações concorrentes, além do rate limit de novos pedidos. Os links legados permanecem sujeitos às regras anteriores conforme as decisões registradas. A causa do 503 visto no navegador continua inconclusiva e não é demonstrado que a remoção de Redis a resolveria.

## Grau de certeza

Alto para os pontos de acoplamento demonstrados no código, para a separação entre SMTP e Redis e para o fato de que remover apenas as variáveis causa falha no runtime atual. Médio para os riscos de gravação concorrente no Sheets, inferidos pela sequência de leitura e escrita protegida pelo lock. Baixo para atribuir o 503 específico à indisponibilidade do Redis, pois a exceção dessa requisição não foi capturada nos registros disponíveis.

## Pontos ainda não comprovados

- Se a implantação Production e as variáveis atuais permanecem iguais às consultadas na evidência anterior.
- Qual exceção, dependência ou operação gerou o 503 da captura específica.
- A frequência de concorrência entre operações do mesmo endereço e a ocorrência prática de gravações perdidas sem o lock.
- Se a intenção de retirada abrange somente o fluxo do guia ou toda a aplicação. Esta diferença determina se os consumidores de Redis da rota de contato e da supressão da newsletter também entram no escopo futuro.
