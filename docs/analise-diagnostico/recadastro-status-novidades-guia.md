# Diagnóstico do status de novidades no recadastro do guia

## Objeto da investigação

Determinar por que um cadastro confirmado e entregue pelo fluxo do guia permaneceu com `novidades_status` igual a `descadastrado`, identificar onde esse estado pode persistir e verificar se um novo cadastro o redefine para `pendente` antes da confirmação.

## Contexto

Em 30/11/2026, foram cadastrados três endereços, confirmados pelo link e atendidos com o envio do material. Nos dados apresentados, o primeiro ficou como `descadastrado`; os outros dois ficaram como `ativo`. O comportamento esperado informado para um novo cadastro é iniciar em `pendente` e passar a `ativo` após a confirmação.

## Evidências examinadas

- Dados apresentados pelo responsável nesta conversa: três linhas da aba do guia e três estados operacionais em JSON, com horários de 30/11/2026, estado de projeção `clean` e uma solicitação em cada registro. Os endereços, identificadores, tokens e hashes não foram reproduzidos neste documento.
- `web/lib/guide/service.ts:98-127`: solicitação, deduplicação por chave, inicialização do estado e criação do primeiro pedido.
- `web/lib/guide/service.ts:129-150`: confirmação, atualização do status de novidades e entrega do arquivo.
- `web/lib/guide/service.ts:170-180`: descadastro pelo fluxo atual do guia.
- `web/lib/guide/store.ts:13-45`: persistência operacional no Redis e consulta à supressão legada.
- `web/lib/guide/store.ts:48-76` e `web/lib/guide/projection.ts:61-99`: alternativa de persistência do estado técnico no Google Sheets e projeção da linha visível.
- `web/lib/guide/runtime.ts:19-27`: seleção do armazenamento operacional por `GUIDE_SHEETS_SOURCE_OF_TRUTH` e ligação com a consulta de supressão legada.
- `web/lib/forms/shared-kv.ts:21-30,35-40,73-75` e `web/lib/forms/handler.ts:67-74`: chave persistente de supressão usada pelo fluxo anterior de newsletter.
- `web/lib/guide/projection.ts:14-18`: mapeamento do estado operacional para as colunas visíveis da aba do guia.
- `docs/decisoes-implementacao.md:41-52,82-98`: decisão documentada de preservar supressão para evitar reativação acidental e registro de que a implementação automatizada de descadastro e supressão ainda era pendente naquela atualização documental.

## Estado observado

- Os três registros apresentados têm confirmação e envio do material com estado `aceito_smtp`, confirmação concluída e um download utilizado.
- O primeiro registro tem `novidades_status: descadastrado` e `novidades_alterado_em` vazio. Seu estado JSON também tem `news: descadastrado`, `newsChangedAt: ""`, `projection: clean` e uma única solicitação. Os outros dois têm status `ativo` e data de alteração igual ao horário da confirmação.
- Ao iniciar uma solicitação, o código cria `pendente` apenas quando não há estado operacional. Nesse caso, antes de criar o estado, consulta a chave legada de supressão; se ela estiver marcada, cria o estado com `descadastrado` e data vazia.
- Se já houver estado operacional, uma nova solicitação é acrescentada ao histórico existente sem redefinir `news` nem `newsChangedAt`.
- Na confirmação, o código promove novidades de `pendente` para `ativo`. Não altera `descadastrado`.
- O envio do material ocorre após a confirmação independentemente de o status de novidades ser `pendente`, `ativo` ou `descadastrado`.
- O estado operacional fica no Upstash Redis por padrão ou na aba técnica `Guia Estado` quando `GUIDE_SHEETS_SOURCE_OF_TRUTH` está configurada como `true`. A linha da aba `Guia Antes da Consulta` é uma projeção separada. O código também consulta no Redis a chave legada `newsletter:<endereço>`.

## Análise

O estado `descadastrado` não impediu a confirmação do endereço nem a entrega do material. Esses passos pertencem ao processamento da solicitação e continuam mesmo quando a preferência de novidades está descadastrada.

O padrão do primeiro registro é compatível com a inicialização de um novo estado a partir de uma supressão legada: o estado contém somente a solicitação recém-criada, mantém `newsChangedAt` vazio e já nasce como `descadastrado` se `legacySuppressed(email)` retornar verdadeiro. O fluxo antigo de newsletter grava essa supressão numa chave persistente do Upstash.

Esse padrão também evidencia a falha de recadastro observada. Quando o estado do guia já existe como `descadastrado`, novo consentimento no formulário não o redefine para `pendente`; depois, a confirmação só ativa estados que ainda estejam `pendente`. Portanto, a confirmação e a entrega podem ter sucesso enquanto a preferência continua descadastrada.

Há uma divergência entre a expectativa informada para um novo consentimento explícito no formulário do guia e a decisão documentada de preservar supressões para impedir reativação acidental. A decisão documentada explica a intenção de proteção, mas não resolve a distinção entre reenvio acidental e novo consentimento explícito.

## Hipóteses avaliadas

- **Supressão anterior da newsletter propagada ao primeiro estado do guia: sustentada como explicação provável.** O código consulta essa chave ao criar um estado sem histórico. O JSON apresentado, com uma única solicitação, status descadastrado e data de alteração vazia, corresponde ao formato produzido quando a supressão legada é encontrada.
- **Falha na confirmação ou no envio do material: descartada para os três casos apresentados.** Os registros mostram confirmação concluída e ambos os envios aceitos pelo SMTP. Esses resultados não demonstram, por si, a entrega na caixa postal, mas o responsável relatou que recebeu as mensagens e os arquivos.
- **Recadastro de estado existente reativa a preferência: descartada no código examinado.** A solicitação preserva o status já existente e a confirmação só promove `pendente` para `ativo`.

## Diagnóstico

A lógica de recadastro **não atende ao comportamento esperado informado**. Ela preserva `descadastrado` quando o estado do guia já existe; por isso, uma nova confirmação não o transforma em `ativo`. Além disso, ao criar o primeiro estado do guia, uma supressão anterior no fluxo de newsletter é importada do Upstash e deixa o status inicial como `descadastrado`, mesmo com uma solicitação nova e consentimento registrado.

O primeiro dos três casos é provavelmente explicado por essa supressão legada. Os dados apresentados não permitem confirmar diretamente que a chave correspondente ainda estava marcada no Redis no instante do cadastro. A persistência existe no código: o estado operacional pode estar no Redis ou no Google Sheets técnico, a linha visível é projetada na aba do guia, e a supressão legada permanece numa chave própria do Redis.

## Grau de certeza

Alto quanto à falha geral de recadastro, pois a preservação de `descadastrado` e a condição de promoção para `ativo` estão explícitas no código. Médio quanto à causa exata do primeiro registro: os campos e o histórico correspondem à inicialização por supressão legada, mas o valor da chave de Redis e a configuração efetiva do ambiente no momento não foram inspecionados.

## Pontos ainda não comprovados

- Se a chave de supressão legada do primeiro endereço estava marcada no Redis no momento do cadastro.
- Qual armazenamento operacional estava selecionado no ambiente que processou os pedidos, Redis ou `Guia Estado` no Google Sheets.
- Se houve alguma edição manual da linha ou do estado técnico antes da captura dos dados apresentados.
