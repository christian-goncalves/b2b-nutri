# Diagnóstico da falha de download do guia em Production

## Objeto da investigação

Reconstruir o fluxo do guia “Antes da Consulta”, explicar o limite das evidências para a falha do download em Production e comparar as regras atuais com o acesso permanente, compartilhável e sem limite de downloads solicitado.

## Contexto

O formulário local foi relatado como funcional. Em Production, o pedido do e-mail de teste retornou HTTP 202; após confirmação, o endereço recebeu a mensagem de entrega. Ao abrir o link, desktop e telefone mostraram “Não foi possível iniciar o download. O acesso pode ter vencido ou atingido o limite.”

O registro de teste informado pelo responsável mostra cadastro ativo, confirmação e entrega aceitas pelo SMTP, acesso ainda válido e um download utilizado. O estado JSON também indica acesso ativo dentro da validade. Tokens, hashes, URLs assinadas e segredos não foram reproduzidos neste documento.

O comportamento desejado mantém a confirmação do endereço por e-mail, entrega o PDF por link permanente e permite downloads ilimitados. O link pode ser encaminhado; as mensagens futuras devem trazer o link sem explicar compartilhamento ou permissões e sem informar um prazo de expiração.

O responsável também indicou que a contagem por endereço deve distinguir uma tentativa iniciada de um download recebido por completo. A confirmação de que o navegador recebeu todos os bytes é importante para classificar a transferência como concluída; isso não equivale a provar que o arquivo foi salvo em disco.

## Evidências examinadas

- Instruções do projeto: `AGENTS.md`, `docs/roteiro.md`, `docs/decisoes-implementacao.md` e `web/AGENTS.md`.
- Especificação vigente: `docs/especificacao-fluxo-guia-email.md`, principalmente as seções 1, 3 a 7, 9 e 11 a 13.
- Formulário e ação: `web/components/guide-capture-action.tsx:15-70` e `web/components/guide-capture-form.tsx:9-58`.
- Rotas: `web/app/api/guia/route.ts:1-4`, `web/app/guia/confirmar/route.ts:1-5` e `web/app/guia/baixar/route.ts:1-5`.
- Protocolo HTTP e página de download: `web/lib/guide/http.ts:6-24`, `26-40`, `42-89`.
- Serviço de estados, confirmação, entrega e download: `web/lib/guide/service.ts:15-39`, `40-60`, `101-165`, `166-182` e `184-197`.
- Modelo e assinatura: `web/lib/guide/model.ts:3-39`; texto e versão do consentimento: `web/lib/guide/consent.ts:1-2`.
- Persistência e coordenação: `web/lib/guide/store.ts:9-73`; projeção e validação das abas: `web/lib/guide/projection.ts:4-7`, `17-21`, `78-145` e `146-273`.
- Blob e escolha do armazenamento: `web/lib/guide/runtime.ts:9-37`.
- Mensagens e transporte SMTP: `web/lib/guide/email.ts:6-30` e `web/lib/forms/email.ts:150-164`.
- Variáveis documentadas, sem leitura ou reprodução de valores: `web/.env.example:1-34`; credenciais de Sheets: `web/lib/forms/sheets.ts:43-73`; Upstash: `web/lib/forms/shared-kv.ts:12-18`.
- Privacidade vigente: `web/app/privacidade/page.tsx:30-50`, `72-91`; termos: `web/app/termos/page.tsx:11-45`.
- Documentação local do Next.js instalado, versão 16.4.6: `web/node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md:13-51`, que descreve Route Handlers com APIs Web `Request` e `Response`.
- Evidência de Production: listagem Vercel do projeto mostra o deploy de produção mais recente como `READY`. A consulta de erros em sete dias não encontrou erros de runtime. A consulta de logs para 24 horas falhou porque o plano disponível retém logs por uma janela menor; uma consulta para os 50 minutos anteriores não trouxe logs correspondentes a `/guia/baixar`. O agente não repetiu cadastro ou download nem fez requisição ao link de teste.
- Evidência fornecida pelo responsável: HTTP 202 no pedido, recebimento das duas mensagens, estado do registro e reprodução da mensagem de erro em desktop e telefone.

## Estado observado

- O formulário React começa sem consentimento marcado, exige e-mail e checkbox, e envia `POST /api/guia` com chave de idempotência. O envio retorna sucesso quando a solicitação e a tentativa de SMTP terminam sem erro (`web/components/guide-capture-form.tsx:18-35`, `web/lib/guide/http.ts:42-58`).
- O endpoint aplica origem permitida, limite por IP e validação do conteúdo. O serviço registra a solicitação e o consentimento como pendentes, projeta os dados e tenta enviar a confirmação (`web/lib/guide/http.ts:42-58`, `web/lib/guide/service.ts:101-136`).
- O link de confirmação leva um token HMAC separado do token de download. A confirmação verifica o prazo de 24 horas, marca a data de confirmação, abre ou reaproveita uma janela de sete dias e envia a segunda mensagem (`web/lib/guide/model.ts:21-35`, `web/lib/guide/service.ts:138-164`).
- O e-mail de entrega contém um link individual, instruções de download e o prazo de sete dias. O fluxo atual não anexa o PDF (`web/lib/guide/email.ts:17-28`).
- `GET /guia/baixar` valida formato e assinatura do token e monta uma página HTML. Ele não consulta o estado persistido nem comprova que o acesso continua ativo. O JavaScript da página oculta o botão, faz POST para a mesma rota, exige resposta PDF, carrega a resposta inteira em `Blob` e clica num link temporário (`web/lib/guide/http.ts:8-19`, `65-71`).
- `POST /guia/baixar` exige origem e formulário válidos. O serviço lê o estado, verifica projeção, validade e limite, confere o Sheets, abre o PDF privado no Blob, incrementa o contador, grava a projeção e então retorna o stream em uma resposta `application/pdf` (`web/lib/guide/http.ts:73-89`, `web/lib/guide/service.ts:166-182`, `web/lib/guide/runtime.ts:28-36`).
- O estado atual limita a três downloads dentro de sete dias. A janela e o contador são guardados no estado do guia; a planilha exibe a data final e o saldo usado (`web/lib/guide/model.ts:13-19`, `web/lib/guide/service.ts:160-161`, `172-180`, `web/lib/guide/projection.ts:17-21`).
- O estado operacional pode estar no Redis ou na aba técnica do Sheets, conforme `GUIDE_SHEETS_SOURCE_OF_TRUTH`; no segundo modo, Redis mantém o bloqueio concorrente e Sheets mantém estado e histórico. A aba visível é uma projeção que também pode servir de entrada para ajustes administrativos (`web/lib/guide/runtime.ts:19-25`, `web/lib/guide/store.ts:13-73`, `web/lib/guide/projection.ts:78-145`).
- O PDF é lido do Blob privado pelo servidor. `head` valida presença e tipo; `get` abre o stream. A rota declara runtime `nodejs` e duração máxima de 120 segundos (`web/lib/guide/runtime.ts:28-36`, rotas acima).
- O caminho usa Lark Mail via Nodemailer e credenciais no servidor. O registro `aceito_smtp` significa que o transporte aceitou o envio, não prova chegada à caixa nem conclusão da transferência do PDF (`web/lib/guide/email.ts:24-30`, `web/lib/forms/email.ts:150-164`).
- A resposta de erro do navegador trata qualquer resposta não-OK, tipo diferente de PDF, falha de rede ou erro ao criar o `Blob` como a mesma falha de expiração/limite (`web/lib/guide/http.ts:8-9`). Uma falha do servidor em `perform` também vira HTML com status e texto próprios, mas o script descarta esses detalhes (`web/lib/guide/http.ts:21-24`, `73-89`).
- A mensagem de erro elimina o formulário de ação no início. Quando falha, a página não oferece uma repetição direta do mesmo link; orienta a voltar ao site e pedir novamente (`web/lib/guide/http.ts:8-9`).
- Cabeçalhos atuais do fluxo incluem `private, no-store`, `Referrer-Policy: origin`, `X-Robots-Tag: noindex, nofollow, noarchive`, `nosniff` e CSP que restringe conexão e envio de formulário à mesma origem (`web/lib/guide/http.ts:6`, `17-19`).
- A política publicada descreve coleta para controlar prazo e downloads, confirmação em 24 horas e link de sete dias (`web/app/privacidade/page.tsx:30-50`).

## Análise

### Fluxo e confirmação

O registro de consentimento e a verificação do endereço são etapas distintas no estado. O checkbox obrigatório registra versão e horário da autorização; a confirmação do endereço só ocorre depois de uma ação POST com token próprio. Para a solicitação mais recente, a confirmação também ativa a preferência de novidades. Uma solicitação antiga confirmada ainda pode receber o material, mas não ativar a autorização mais recente, conforme `docs/decisoes-implementacao.md:15-21` e `web/lib/guide/service.ts:138-164`.

A autorização de novidades não é a condição consultada pelo endpoint de download. O acesso depende do token de download e da janela salva; descadastrar novidades não encerra o acesso já emitido (`web/lib/guide/service.ts:166-197`). Portanto, confirmação do e-mail, consentimento de novidades e autorização de acesso ao arquivo são estados relacionados, mas não idênticos. A autorização atual continua combinando solicitação do guia e novidades num único checkbox obrigatório, como define `web/lib/guide/consent.ts:1-2` e a especificação na seção 3.

### Falha em Production e consumo do contador

O status HTTP do POST de download não foi observado nesta investigação. A evidência de Production recebida do responsável, porém, mostra estado ativo, dentro do prazo e com um download contabilizado. Se esse contador corresponde à tentativa que exibiu a mensagem, o serviço já passou pela validação do token e da janela, pela leitura do Sheets e pela abertura do PDF no Blob. O contador só é incrementado depois de `openPdf()` retornar, antes de a resposta com stream ser criada (`web/lib/guide/service.ts:172-181`). Isso enfraquece expiração e limite como causas da tentativa relatada, mas não comprova que todos os bytes chegaram ao navegador.

Depois de gravar o contador, a implementação não acompanha a conclusão da transferência e não restaura o saldo se a conexão cair, a leitura do stream falhar, a página for fechada, o navegador rejeitar o download ou `response.blob()` falhar. Assim, uma resposta válida no servidor pode resultar em falha visual no cliente e ainda consumir uma tentativa. Se a gravação da projeção falhar, o serviço tenta marcar o estado como incerto e bloqueia novas ações para conferência; em modo Sheets, a gravação do estado canônico e das linhas individuais também pode ficar parcialmente concluída (`web/lib/guide/service.ts:28-38`, `166-181`; `web/lib/guide/store.ts:57-72`; `web/lib/guide/projection.ts:131-145`).

A reprodução em desktop e telefone enfraquece a hipótese de defeito exclusivo de um aplicativo móvel. O uso de `fetch` seguido de leitura integral em `Blob` permanece um ponto de falha comum aos dois: interrupção de rede ou problema de memória durante a leitura pode ocorrer depois do consumo do saldo. Não há evidência de status, cabeçalhos, console do navegador, evento de rede ou término do stream para escolher entre essas causas.

A mensagem é enganosa como diagnóstico: ela atribui toda falha à validade ou ao limite, mas o `catch` também recebe erros HTTP, respostas HTML de falha, tipo inesperado, rejeição de `fetch`, falha ao ler o corpo e falha ao criar ou baixar o `Blob`. As condições de expiração e limite são somente duas causas possíveis (`web/lib/guide/http.ts:8-9`, `21-24`; `web/lib/guide/service.ts:172-180`).

As informações do registro tornam improvável que o pedido, o envio SMTP ou a confirmação sejam a falha central da abertura do arquivo. O estado e o contador são compatíveis com o backend ter autorizado e reservado uma transferência. Como os logs consultados não cobrem comprovadamente o instante do teste e o estado não demonstra o resultado do stream no cliente, a causa exata da falha em Production permanece inconclusiva.

### Restrições, compartilhamento e escopo dos arquivos

O token de download é um bearer token assinado, vinculado a um hash determinístico do e-mail e ao ID da janela. Não inclui o e-mail em texto, mas quem possuir o link pode usá-lo sem login. O link já pode ser encaminhado hoje; a regra atual faz todos os portadores compartilhar o prazo e o saldo associados àquele estado (`web/lib/guide/model.ts:21-35`, `web/lib/guide/service.ts:19-22`, `166-181`; `docs/especificacao-fluxo-guia-email.md`, seção 5). A configuração HMAC limita falsificação, mas não identifica a pessoa que abriu o link.

A validade de sete dias e o teto de três downloads são as restrições explícitas do link. Há também limites operacionais distintos: até três solicitações por hora e uma por minuto, bloqueio de processamento concorrente, exigência de origem exata no POST, dependência do estado correspondente no Redis ou Sheets e do Blob privado disponível. Esses controles não equivalem à validade do link (`web/lib/guide/service.ts:113-115`, `web/lib/guide/http.ts:26-28`, `web/lib/guide/store.ts:25-40`, `57-72`).

Uma URL permanente continuaria sendo uma credencial portadora. Ela aumentaria o período de exposição em histórico do navegador, encaminhamentos e sistemas que observam URLs; os cabeçalhos atuais reduzem cache, indexação e envio de referenciador, mas não impedem que o destinatário compartilhe o link ou o PDF. Depois que o arquivo é baixado, revogar o link não recolhe cópias já salvas. O Blob privado e a rota do servidor evitam expor diretamente uma URL pública do armazenamento.

Os Termos atuais explicam licença individual e proibição de compartilhar o arquivo completo no contexto de e-books comprados, mas não definem explicitamente o guia gratuito (`web/app/termos/page.tsx:28-39`). O responsável indicou que as mensagens de entrega não devem incluir explicações sobre compartilhamento ou permissões.

O link atual depende de um estado para reconhecer a janela. A opção Redis não define expiração da chave de estado, e o modo Sheets preserva estado canônico e linhas de solicitação; isso permite persistência, mas não há endpoint ou interface de revogação dedicado identificado no fluxo examinado (`web/lib/guide/store.ts:25-42`, `57-72`; `web/lib/guide/projection.ts:131-145`). Remover a checagem de prazo e contador não decide sozinho quanto tempo reter consentimento, hashes e histórico.

Os pontos que participariam de uma alteração futura são `web/lib/guide/http.ts`, `web/lib/guide/service.ts`, `web/lib/guide/model.ts`, `web/lib/guide/runtime.ts`, `web/lib/guide/store.ts`, `web/lib/guide/projection.ts`, `web/lib/guide/email.ts`, `web/components/guide-capture-form.tsx`, `web/app/privacidade/page.tsx` e as abas existentes do Sheets. `web/.env.example` e a configuração Vercel entram se mudar a fonte do arquivo, segredo, retenção ou integrações. A mensagem de FAQ na home também menciona “até três downloads em sete dias” em `web/app/page.tsx:261-262`.

### Persistência, históricos e métricas

O contador atual é simultaneamente trava de autorização e campo projetado para a planilha. A intenção registrada mantém a contagem associada ao e-mail, mas sem usá-la para bloquear downloads ilimitados. O critério indicado para contar um download é a confirmação de recebimento integral pelo navegador, não a autorização da requisição nem a abertura do stream. A implementação atual não atende a esse critério: incrementa antes de transmitir o stream. A conclusão de leitura do corpo pelo navegador pode ser confirmada pelo cliente; o navegador não fornece uma confirmação confiável de que o arquivo foi efetivamente gravado em disco. A planilha e a validação de ajustes administrativos ainda assumem contador inteiro de 0 a 3 (`web/lib/guide/projection.ts:17-21`, `61-65`).

Há registros existentes com prazo e saldo, e o esquema técnico está em `schema: 1`. A decisão é manter a regra antiga para links ainda válidos e exigir nova confirmação para links vencidos. Novos links devem ser permanentes até revogação administrativa, que invalida também as cópias encaminhadas. A consistência entre estado canônico, linhas individuais e colunas visíveis continua relevante, porque a planilha é parte do estado verificável e pode ser editada para acionar operações administrativas (`web/lib/guide/model.ts:13-19`, `web/lib/guide/projection.ts:35-66`, `78-145`).

O envio atual é por link e não tem anexo (`web/lib/guide/email.ts:17-28`); a decisão é manter essa forma e tornar o acesso permanente até revogação. O link preserva uma cópia no Blob privado e permite invalidar centralmente o acesso, mas depende da disponibilidade da aplicação e permanece uma credencial portadora.

O CP-06 ainda lista verificação de segurança, testes, documentação e checklist Vercel como entregas pendentes; o registro do deploy inicial não encerrou os demais critérios (`docs/roteiro.md:381-396`). As decisões de produto foram esclarecidas nesta conversa, mas o código, a política de privacidade e a FAQ ainda refletem prazo e limite anteriores.

## Hipóteses avaliadas

- **Prazo vencido ou limite de três downloads como causa da falha relatada:** enfraquecidos pelo estado ativo, pela validade informada e pelo contador em um; não descartados sem confirmar que o registro corresponde exatamente ao link e à tentativa que falhou.
- **Falha exclusivamente do aplicativo móvel:** enfraquecida pela repetição também em desktop. Um problema comum ao fluxo `fetch`/`Blob` permanece possível.
- **Falha em SMTP, formulário ou confirmação do e-mail:** enfraquecida pelo recebimento das duas mensagens e pelo registro aceito pelo SMTP. Isso não prova entrega completa do PDF.
- **Falha depois da reserva do download:** sustentada pelo posicionamento do incremento no serviço e pelo contador reportado, se este pertence à tentativa. Pode envolver corpo interrompido, leitura no cliente ou outra falha posterior à resposta; falta telemetria para escolher uma causa.
- **Falha atual de Production atribuível a um evento de runtime visível na Vercel:** sem confirmação. Não houve erro de runtime no recorte de sete dias; logs do instante do teste não estavam disponíveis no recorte consultado.

## Diagnóstico

O fluxo atual mantém a confirmação por e-mail e envia a entrega depois dela, mas oferece acesso temporário de sete dias, limitado a três transferências, por link bearer que pode ser compartilhado e cujo uso é agregado ao mesmo endereço/janela. A mensagem de erro do navegador não identifica a causa real: agrupa bloqueios de autorização, erros HTTP e falhas de rede ou de leitura do PDF sob a mesma explicação de prazo/limite.

O código registra uma transferência utilizada depois de validar o acesso e abrir o PDF, porém antes de o navegador concluir a leitura do stream. Se o registro informado corresponde à tentativa que falhou, há evidência de que a requisição passou pelos controles anteriores à entrega; não há evidência de que o navegador recebeu todos os bytes. Essa assimetria explica como um erro visível pode coexistir com contador incrementado. A causa exata da falha em Production permanece inconclusiva por falta do status e corpo HTTP, telemetria do navegador e logs do instante.

O comportamento desejado não está implementado e diverge das decisões registradas para a validade e o limite. O critério de contar por e-mail somente após confirmação de recebimento integral pelo navegador também não está implementado. A confirmação do endereço pode continuar independente da autorização de novidades, e o formulário manterá literalmente o consentimento conjunto atual. A entrega por link, revogação administrativa, tratamento dos links antigos e contagem por e-mail sem bloqueio foram esclarecidos na conversa; o código e os textos publicados ainda refletem o comportamento anterior.

## Grau de certeza

Alto para o fluxo local, as restrições de sete dias e três downloads, a reserva do contador antes da transferência, a natureza genérica da mensagem e os pontos de código envolvidos. Médio para a inferência de que o backend autorizou a tentativa de Production, pois ela depende de o contador informado corresponder à tentativa que falhou. Baixo para identificar a causa final no navegador, pois não foram observados resposta, stream, rede ou console durante a falha.

## Pontos ainda não comprovados

- Se o download contabilizado pertence à tentativa que mostrou a mensagem ou a uma tentativa anterior.
- O status HTTP, cabeçalhos e corpo retornados ao POST de download da tentativa relatada.
- Se todos os bytes do Blob privado foram transmitidos e se o navegador conseguiu consumi-los.
- Se o navegador gravou o arquivo em disco depois de informar que recebeu o corpo completo; esse resultado não é comprovável pelo fluxo web observado.
- Se houve erro de console, bloqueio do navegador, interrupção de rede, falha no stream ou resposta HTML de erro.
- A configuração e conectividade atuais de Redis, Sheets, Blob e SMTP em Production, além do resultado `READY` do deploy.
- Qual prazo de retenção será aplicado aos estados e históricos associados aos endereços; essa decisão não foi definida na conversa.
