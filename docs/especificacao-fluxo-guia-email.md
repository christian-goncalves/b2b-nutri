# Especificação da solicitação e entrega do guia por e-mail

**Escopo:** um formulário para solicitar “Antes da Consulta”, confirmar o endereço e receber acesso temporário ao PDF completo.

| Campo | Definição |
| --- | --- |
| Status | Fluxo local validado; duas mensagens recebidas no teste anterior; UX de um clique por e-mail validada com navegador e download simulado; publicação pendente |
| Responsável | Responsável pelo produto B2B Nutris |
| Público | Responsável pelo produto e agente de implementação |
| Base | [Diagnóstico da captação e entrega](analise-diagnostico/captacao-confirmacao-email-entrega-guia.md) |
| Limites | Sem campanhas, publicação ou alteração de plano; teste de duas mensagens autorizado para a caixa controlada do responsável |

## 1. Resultado esperado

A pessoa solicita o guia no formulário da home e escolhe explicitamente a autorização conjunta para o material e as novidades. Recebe um e-mail de confirmação. Após confirmar o endereço, recebe outro e-mail com o link individual do PDF. Não há um terceiro e-mail de boas-vindas nem outro formulário de newsletter.

Esta especificação registra as escolhas feitas na conversa de 2026-11-28 e 2026-11-29. Os pontos marcados como proposta ou pendência ainda precisam de definição. O diagnóstico vinculado registra o levantamento anterior à implementação. O capítulo 11 identifica o código e a evidência atual de validação.

Aceite específico: em 2026-11-29, o responsável aceitou o modelo de PDF privado acessado pelo servidor e entregue ao visitante por link individual, sem conta, senha ou login. Esse aceite não encerra as pendências do capítulo 9.

## 2. Base e limites

O checkout consultado tem HEAD `9f87fd8f26bd817c50056f6b42d1f68263bd2d63` e alterações locais preexistentes. A referência identifica a base Git; não representa um snapshot limpo dos arquivos consultados.

O diagnóstico identifica os componentes do modal, os módulos de formulários e os contratos atuais de Sheets, Redis e SMTP. Esses contratos não representam o fluxo desta especificação. A implementação deve preservar o restante da aplicação e os registros anteriores de contato e newsletter.

A captação pública de contato deve parar de receber novas mensagens. O código e os dados existentes devem ser preservados. Campanhas, contas de visitantes, pagamentos e uma área administrativa de arquivos não integram o primeiro teste de entrega.

## 3. Formulário único e autorização

O responsável escolheu vincular o guia e as novidades em uma única autorização. A caixa deve começar desmarcada. O texto deve aparecer antes do envio, junto ao e-mail e à política de privacidade. A solicitação não deve ser aceita sem essa manifestação explícita.

Texto proposto para revisão:

> Quero receber o guia Antes da Consulta e autorizo a B2B Nutris a enviar conteúdos, novidades sobre materiais e lançamentos para este e-mail. Posso cancelar o recebimento de novidades a qualquer momento.

O botão de solicitação representa o pedido do guia. A autorização marcada registra a escolha no primeiro formulário, mas a inscrição para novidades só se torna elegível após confirmar o endereço. Abrir a mensagem ou carregar uma imagem de rastreamento não confirma o endereço.

O vínculo entre material e novidades é uma decisão expressa do responsável. Sua adequação final permanece pendente de revisão de privacidade. A [LGPD, artigos 5, 8 e 9](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) exige consentimento livre, informado, específico e demonstrável, além de permitir revogação. Esta especificação não atesta conformidade jurídica do vínculo escolhido.

> **Escolha e motivo: captação única**
>
> **O quê:** reunir a solicitação e a autorização no formulário do guia, com uma única confirmação por e-mail.
>
> **Por quê:** atender à escolha do responsável de concentrar a captação. A redução de formulários não elimina a necessidade de demonstrar as finalidades autorizadas.
>
> **Alternativa considerada:** novidades opcionais no mesmo formulário permitiriam receber somente o material. O responsável rejeitou essa alternativa nesta conversa.
>
> **Contingência:** se a revisão de privacidade exigir independência, manter um formulário e tornar apenas a autorização de novidades opcional.

## 4. Sequência das duas mensagens

1. O servidor valida e normaliza o e-mail, verifica a autorização, aplica proteção contra abuso e registra a solicitação com horário.
2. A aplicação registra a solicitação como pendente e tenta enviar a primeira mensagem. Não marca a inscrição como confirmada nessa tentativa.
3. A primeira mensagem identifica a B2B Nutris, explica a solicitação e a autorização escolhida, apresenta a validade de 24 horas e uma ação clara de confirmação.
4. Uma confirmação válida associa o endereço confirmado à autorização registrada. A aplicação registra o horário e invalida o uso futuro daquela confirmação para novas transições.
5. A aplicação prepara uma única entrega e tenta enviar a segunda mensagem com o link individual. Repetir a confirmação não cria outra autorização nem outro envio lógico.
6. A segunda mensagem informa prazo, limite de downloads e como pedir novamente depois do vencimento. O arquivo completo não deve aparecer em uma URL pública estável.

O reaproveitamento da inscrição em novidades não deve disparar automaticamente a mensagem antiga de boas-vindas. A sequência normal tem somente as duas mensagens descritas. Reenvios solicitados e recuperação de falhas são eventos separados, registrados como tais.

A pedido do responsável, o botão no primeiro e-mail abre uma página que submete a confirmação automaticamente. Não é necessário um segundo clique. O GET da página não altera o registro; o navegador executa um POST com o token. A página mantém um botão para o caso de JavaScript indisponível. Leitores de e-mail que executem JavaScript e submetam formulários também podem confirmar automaticamente; esse risco acompanha a escolha de um clique.

Na revisão posterior, o responsável manteve as duas mensagens e definiu um clique por mensagem. A tela “E-mail confirmado” mostra um X, sem “Voltar ao início”: ele tenta fechar a aba e, se o navegador impedir, informa que a aba pode ser fechada manualmente. O segundo e-mail usa o CTA “Baixar o E-book”. Ao abrir o link, a página envia a solicitação de download automaticamente e inicia o arquivo sem outro botão visível. Ela pode permanecer aberta com uma mensagem curta e X. Se o servidor recusar o download, a página mostra a falha. O botão do formulário permanece como alternativa apenas quando JavaScript não executar; não há repetição automática em caso de falha.

## 5. Link individual e limite por endereço

O link identifica uma autorização de acesso associada ao e-mail confirmado, sem expor o endereço ou credenciais na URL. Todas as pessoas podem receber o mesmo arquivo, mantendo autorizações de acesso diferentes.

A preparação visual está suspensa por escolha do responsável, conforme o capítulo 6.2. A identificação individual da cópia e o rastreamento de abertura do arquivo não integram esse teste.

O acesso admite até três downloads por e-mail durante sete dias. A janela começa na emissão do primeiro link. Novas solicitações ou novos links durante essa janela compartilham o saldo restante e a mesma data final. Não podem reiniciar o contador nem prolongar a janela.

Depois do vencimento, uma nova solicitação exige outra confirmação de e-mail e abre uma nova janela. Cada solicitação aceita entra no histórico. A preferência de novidades e um eventual descadastro não devem ser sobrescritos por uma repetição técnica.

O limite deve resistir a requisições simultâneas. Requisições inválidas, confirmação repetida e GET isolado da página não consomem downloads. Uma automação que execute JavaScript e envie a solicitação pode consumir uma tentativa; o clique único não permite excluir completamente esse risco. O acesso direto ao armazenamento não pode permitir contornar o controle.

O servidor obtém o stream autenticado do PDF e reserva uma unidade no estado operacional antes de liberar a transferência. A ausência do arquivo não consome unidade. Uma interrupção posterior pode consumir uma unidade. Se o registro da reserva ou sua projeção no Sheets ficar incerto, a aplicação bloqueia o fluxo para conferência; uma reserva pode permanecer mesmo sem entrega comprovada. Não se registra recebimento completo como consequência da reserva.

Um link encaminhado pode ser utilizado por outra pessoa e consumir o saldo do endereço associado. Não há exigência aprovada de login do visitante ou validação de identidade a cada download.

O visitante não deve criar conta, informar senha nem entrar em um sistema de autenticação para obter o material. O link recebido por e-mail contém a autorização temporária de acesso. O servidor valida essa autorização e acessa o PDF privado com sua própria credencial. A planilha de registros e as credenciais do armazenamento não são expostas ao visitante.

## 6. Persistência e responsabilidades

O Google Sheets está escolhido para consulta dos registros. Deve haver separação dos dados do guia em relação às mensagens antigas de contato. A captura do guia não deve utilizar o contrato antigo da newsletter como se já contivesse confirmação e entrega.

O registro deve permitir conferir e-mail normalizado, origem, autorização, versão do texto apresentado, horário da autorização, confirmação e resultado das duas tentativas de envio. Aceitação pelo SMTP deve ser registrada como aceitação pelo transporte, sem afirmar chegada à caixa de entrada.

O histórico dos preenchimentos deve ocupar uma única coluna com todas as datas e horários de solicitações aceitas. A quantidade pode ser derivada desse histórico. Repetições técnicas da mesma solicitação não devem acrescentar outro preenchimento. Tokens completos e credenciais não pertencem à planilha.

No ambiente local, o Sheets está configurado como armazenamento operacional do guia: a aba visível contém os dados consultáveis e a aba `Guia Estado` contém o estado técnico. O Redis mantém apenas a trava temporária por endereço e a consulta separada à supressão da newsletter antiga. Uma linha visível sem estado técnico correspondente bloqueia outro pedido para o mesmo endereço, em vez de reiniciar prazo, saldo ou autorização. A política de retenção permanece pendente. O adaptador anterior, que guarda o estado no Redis, continua no código para ambientes ainda não migrados.

O PDF fica no Blob privado `b2b-nutris`, em GRU1. A conexão ao projeto `b2b-nutris` inclui Production, Preview e Development, com prefixo BLOB e OIDC. O responsável habilitou Production no painel; o agente acrescentou Development para o teste local. Essa configuração não representa publicação da aplicação. O [diagnóstico anterior](analise-diagnostico/captacao-confirmacao-email-entrega-guia.md#estado-observado) conserva as cotas e o estado examinados na criação.

O checkout não declara região das Functions. Não se presume que elas executem na mesma região escolhida para o Blob. A CLI foi autenticada pelo responsável, a pasta `web/` foi vinculada ao projeto existente e as variáveis Development do Blob foram incorporadas ao `.env.local`, preservando as credenciais anteriores. O token OIDC local é temporário e depende da autenticação da CLI para renovação.

### 6.1. Aba específica e colunas propostas

O responsável escolheu preservar as abas `Contato` e `Newsletter` e separar os registros do material em uma nova aba na mesma planilha. Confirmou que o material deste fluxo continua sendo “Antes da Consulta”. A aba `Guia Antes da Consulta` foi criada com identificador `39001129`, onze cabeçalhos e primeira linha congelada. A leitura das células e a inspeção visual no Google Sheets confirmaram a estrutura. Não houve migração das abas antigas.

Usar uma linha por e-mail normalizado nesta aba. Novos pedidos aceitos atualizam a linha existente e acrescentam um horário ao histórico. Não migrar inscrições antigas nem tratá-las como confirmações deste fluxo.

| Coluna | Conteúdo e finalidade |
| --- | --- |
| `email` | Endereço normalizado, chave da linha para este material |
| `solicitacoes_em` | Datas e horários dos preenchimentos aceitos em `dd/mm/aa | HH:mm`, uma solicitação por linha da mesma célula; a quantidade é derivada da lista |
| `autorizacao_versao` | Identificador do texto e das finalidades apresentados; cada versão deve permanecer consultável no projeto |
| `autorizacao_em` | Horário da manifestação explícita, conservado com a versão correspondente |
| `confirmado_em` | Horário da última confirmação válida do endereço para este fluxo |
| `novidades_status` | `pendente`, `ativo` ou `descadastrado`, independente do resultado do envio do PDF |
| `novidades_alterado_em` | Horário da última mudança desse status, inclusive descadastro |
| `envio_confirmacao` | Resultado da tentativa mais recente da primeira mensagem: `pendente`, `enviando`, `aceito_smtp`, `falhou` ou `incerto` |
| `envio_material` | Resultado da tentativa mais recente da segunda mensagem, com os mesmos estados |
| `acesso_expira_em` | Fim da janela de sete dias atual ou mais recente, sem renovação por repetição dentro da janela |
| `downloads_utilizados` | Quantidade liberada na janela correspondente, de zero a três |

As onze colunas atendem à consulta do registro e às regras discutidas. O material é definido pela aba, a origem pelo formulário único e a contagem de preenchimentos pelo histórico. Não acrescentar nome, telefone, assunto, mensagem, IP, token, link de acesso ou coluna de abertura do PDF. Se outras origens de captação forem introduzidas, seu registro exigirá revisão desse contrato.

As colunas `solicitacoes_em`, `autorizacao_em`, `confirmado_em`, `novidades_alterado_em` e `acesso_expira_em` são exibidas no Sheets como `dd/mm/aa | HH:mm`, no horário de Brasília. Solicitações repetidas ocupam linhas separadas dentro da mesma célula de `solicitacoes_em`. O estado operacional conserva os horários completos em ISO 8601. As linhas já existentes foram ajustadas ao formato de exibição, sem mudar os demais campos.

O Sheets apresenta o estado consultável. Tokens, consumo único, travas, horários e identificadores das tentativas de envio permanecem no armazenamento operacional. Os campos de prazo e downloads na planilha são uma projeção desse estado, sem poder de autorizar acesso. Uma edição manual nessas células não pode renovar o prazo ou o saldo. Durante a escrita, evitar ordenação física ou edição das linhas; usar visualização com filtros para consulta.

O histórico começa com um horário e recebe os novos valores na mesma célula, um por linha. A versão de autorização e o estado de novidades não devem ser sobrescritos por repetição técnica. Uma nova versão de autorização não deve apagar a evidência anterior no armazenamento operacional.

Os resultados de envio representam a solicitação mais recente; o histórico técnico completo precisa permanecer no armazenamento operacional. Um novo pedido não apaga uma confirmação anterior nem reativa quem se descadastrou. Somente a confirmação específica do pedido atual libera sua segunda mensagem.

O adaptador de Sheets aceita a nova aba, leitura e atualização com `RAW`. O módulo `web/lib/guide/projection.ts` aplica os onze cabeçalhos e localiza a linha pelo e-mail. A coordenação fica no serviço do guia. Reaproveitar a autenticação da planilha não equivale a reaproveitar o comportamento single opt-in da newsletter.

### 6.2. Preparação do PDF

O responsável definiu `ebooks/` como fonte dos materiais. Qualquer futura versão preparada deve retornar a essa pasta, preservando o original. O PDF deste fluxo é `ebooks/00 - Antes da Consulta.pdf`. Blob permanece o destino privado para a entrega, e Sheets permanece o registro consultável.

O script `web/scripts/upload-guide.mjs` envia os bytes dessa fonte para um pathname que contém o hash da versão, sem sobrescrever objetos existentes. O upload de teste preservou os 4.577.567 bytes da fonte, com SHA-256 `87a81bfa1514ba659a2e0706b9b429125daa4fdc22db08fec18f3bec813c5393`. A leitura autenticada conferiu esse hash; acesso direto sem credencial retornou HTTP 403.

O responsável pediu adaptar a capa nova para o PDF e, depois, determinou que nenhuma marca d’água seja acrescentada antes de decidir sua composição em conjunto. Não criar nem aplicar marca d’água automaticamente. Capa e PDF não foram alterados nesta implementação. Uma futura preparação exige aprovação visual e conferência da integridade e legibilidade das páginas.

O responsável retirou o rastreamento de abertura do escopo em 2026-11-29. O [diagnóstico de marca d’água e rastreamento](analise-diagnostico/marca-dagua-rastreamento-pdf-guia.md) conserva as conclusões do estudo. Não implementar webhook de abertura, leitor adicional ou identificação individual neste primeiro teste. Permanecem o controle de acesso ao link e o limite de downloads.

## 7. Falhas e repetição

Falha de persistência não pode produzir confirmação falsa de registro. Se o resultado da gravação for incerto, a aplicação deve reconhecer a incerteza e impedir outra gravação automática até conciliar a solicitação.

Se o registro for confirmado e o primeiro envio falhar, preservar o pedido e mostrar que a confirmação não foi enviada. Se o segundo envio falhar após confirmar o endereço, preservar a confirmação e a entrega pendente. Uma repetição técnica não deve acrescentar nova inscrição nem outra entrega lógica.

Não prometer recuperação automática enquanto não existir um mecanismo persistente de tentativas e conciliação. O SMTP pode aceitar uma mensagem antes de uma desconexão; repetir cegamente a tentativa pode duplicar o e-mail. Falha, resultado incerto e envio aceito devem ser estados diferentes.

O código persiste a tentativa antes do SMTP, usa Message-ID estável por solicitação e tipo de mensagem e não repete automaticamente envios em estado incerto. Não existe worker de recuperação. Novos pedidos têm intervalo mínimo de um minuto e limite de três por hora por endereço, além de cinco requisições em quinze minutos por IP. Repetir a mesma chave técnica não acrescenta outro preenchimento. O histórico é limitado a mil solicitações por endereço antes de exigir manutenção, sem apagar datas automaticamente.

O descadastro bloqueia novidades desse cadastro e preserva o acesso já emitido. Novos pedidos não reativam o status. Uma supressão anterior do Redis da newsletter é consultada no primeiro pedido e preservada; sua data fica vazia quando não existe informação histórica. Não há execução de campanhas neste escopo. Uma futura campanha precisa consultar a supressão de ambos os fluxos, inclusive descadastros posteriores na newsletter antiga.

## 8. Critérios de validação

| Cenário | Resultado verificável |
| --- | --- |
| E-mail inválido ou autorização desmarcada | Sem registro aceito e sem envio |
| Solicitação válida | Um registro pendente, um timestamp e uma tentativa lógica da primeira mensagem |
| Recebimento da confirmação | Mensagem encontrada na caixa controlada, com remetente, conteúdo e link corretos |
| Somente GET da página de confirmação | Sem confirmação e sem segunda mensagem; automações que executem JavaScript e enviem o formulário podem confirmar |
| Confirmação dentro de 24 horas | Horário confirmado, autorização vinculada ao texto apresentado e uma entrega preparada |
| Token inválido, expirado ou alterado | Sem transição de estado e sem segunda mensagem |
| Repetição ou concorrência da confirmação | Uma transição e uma entrega lógica |
| Segunda mensagem | Encontrada na caixa controlada, com link individual e regras de acesso |
| Três downloads válidos | Arquivo correto e saldo consumido conforme o critério aprovado |
| Quarto download, inclusive concorrente | Acesso negado, sem exceder três liberações na janela |
| Novo pedido durante a janela | Histórico atualizado, nova confirmação e preservação do prazo e saldo |
| Prazo vencido | Link anterior negado; novo período apenas após nova solicitação confirmada |
| Acesso direto ao arquivo privado | Negado sem autorização do fluxo |
| Falha de Sheets, Redis, Blob ou SMTP | Estado e mensagem coerentes, sem sucesso fictício ou duplicação técnica |
| Descadastro | Novidades bloqueadas e repetição técnica incapaz de reativá-las |
| Contato antigo | Novos recebimentos desativados e dados anteriores preservados |
| Preparação visual do PDF | Pendente de decisão conjunta; nenhum arquivo alterado sem essa definição |
| Nova aba de registros | Uma linha por e-mail, onze cabeçalhos conferidos e atualização sem duplicação; abas antigas preservadas |

Testes isolados cobrem transições e falhas simuladas. O teste integrado exige endereço controlado, persistência real identificável e confirmação de recebimento das duas mensagens. Esses níveis devem ter evidências separadas. Envio real, gravação externa, upload e publicação dependem de autorização específica para o ambiente escolhido.

## 9. Pendências para fechar o rascunho

| Pendência | Responsável | Evidência necessária |
| --- | --- | --- |
| Texto da autorização vinculada e privacidade | Responsável pelo produto | Texto aprovado, finalidades e mecanismo de descadastro |
| Confirmação e scanners | Responsável pelo produto e agente | Um clique confirmado no navegador; GET isolado sem efeito; documentar o risco de scanners que executem JavaScript |
| Download em um clique | Responsável pelo produto e agente | Botão “Baixar o E-book”, início automático do arquivo, falha visível e nenhuma tentativa adicional no teste simulado |
| Reserva de download | Responsável pelo produto e agente | Teste integrado de transferência, interrupções e bloqueio de resultados incertos |
| Persistência operacional e conciliação | Agente de implementação | Exercício do adaptador real e rotina operacional para registros bloqueados |
| Reenvio e recuperação | Responsável pelo produto e agente | Intervalo, limite, tratamento de resultado incerto e execução de tentativas |
| Retenção dos registros | Responsável pelo produto | Prazo e tratamento de pedidos sem confirmação ou com descadastro |
| Arquivo final do guia | Responsável pelo produto | Versão do PDF autorizada para a entrega completa |
| Marca d’água | Responsável pelo produto e agente | Modalidade, composição aprovada e revisão visual da versão derivada |
| Teste real autorizado | Concluído no ambiente local | Pedido, linha, confirmação, duas mensagens recebidas segundo o responsável e download privado conferidos |

## 10. Benefícios e custos

O fluxo concentra a captação em uma experiência e limita a sequência normal a duas mensagens. O histórico permite analisar recorrência sem confundir novos preenchimentos com tentativas técnicas.

A expiração e o limite de downloads exigem estado compartilhado e controle de concorrência. O vínculo entre guia e novidades exige revisão do texto e da manifestação de vontade. A entrega real depende de armazenamento, transporte e confirmação de caixa de entrada, além do código local.

As escolhas do responsável definem o comportamento esperado. O fluxo local e a configuração de armazenamento foram validados. A revisão final de privacidade, a preparação visual do PDF e a publicação permanecem pendentes conforme o capítulo 9.

## 11. Implementação e evidências locais

| Parte | Fonte ou resultado |
| --- | --- |
| Formulário conectado e autorização | `web/components/guide-capture-form.tsx` e `web/lib/guide/consent.ts` |
| Solicitação | `web/app/api/guia/route.ts` e `web/lib/guide/http.ts` |
| Confirmação, download e descadastro | `web/app/guia/{confirmar,baixar,descadastrar}/route.ts` |
| Regras e persistência operacional | `web/lib/guide/{service,model,store}.ts` |
| Sheets, SMTP e Blob | `web/lib/guide/{projection,email,runtime}.ts` |
| Contato | HTTP 410 por padrão; `CONTACT_ENABLED=true` permite ativação explícita futura |
| Testes isolados | `npm run test:guide`: 17 aprovados; `npm run test:forms`: 12 aprovados |
| Tipos e compilação | `npm run typecheck` e `npm run build` aprovados após os ajustes finais |
| Navegador | Playwright a 1440×900 e 390×844: checkbox desmarcado, bloqueio sem autorização, uma chamada após marcar, retorno do foco e ausência de overflow; resposta da API interceptada, sem envio real |
| Dependências | SDK oficial `@vercel/blob` 2.9.0; override de Zod para 4.6.6 corrigiu o alerta da dependência transitiva; `npm install` terminou com zero vulnerabilidades |

O fluxo está habilitado localmente para o teste autorizado. A primeira solicitação retornou HTTP 202, criou uma linha na aba do guia e registrou `envio_confirmacao=aceito_smtp`. O responsável mostrou a primeira mensagem na caixa de entrada. O endereço controlado já estava suprimido no fluxo antigo e permaneceu `descadastrado`, sem bloquear a entrega transacional do material.

No primeiro teste, o responsável abriu o link da mensagem e clicou no botão adicional. O navegador exibiu “Origem não permitida”. A reprodução no Playwright mostrou `Origin: null` no POST porque a página usava `Referrer-Policy: no-referrer`; a checagem exigia a origem local. Ajustamos a política para `origin`, que envia somente a origem no cabeçalho de referência e não expõe o token da URL. O Playwright confirmou `Origin: http://localhost:3000` e a submissão automática após abrir o link, sem segundo clique. O GET isolado continua sem alterar dados. Os 17 testes do guia, a verificação de tipos e o build passaram após a correção.

Usando o pedido de teste autorizado, o navegador confirmou o endereço com a página corrigida. O estado operacional e a aba `Guia Antes da Consulta` registram `confirmado_em=2026-11-29T13:14:47.277Z`, `envio_material=aceito_smtp`, vencimento em `2026-12-06T13:14:47.277Z` e um download utilizado. O teste do endpoint retornou HTTP 200 e 4.577.567 bytes idênticos ao PDF original pelo SHA-256; restam duas tentativas nesse período. O responsável comprovou a primeira mensagem por captura da caixa de entrada e depois confirmou que a segunda mensagem também chegou. O download foi verificado pelo endpoint; não há confirmação de clique do responsável no segundo e-mail. Nenhuma alteração de código foi publicada.

Após a revisão de UX, o template da segunda mensagem passou a usar “Baixar o E-book”. O Playwright abriu o link com token simulado, observou um único POST, recebeu um PDF simulado com nome `antes-da-consulta.pdf` e confirmou que o botão intermediário não estava visível. Um HTTP 410 simulado mostrou a falha sem disparar nova tentativa. A página real de confirmação, já concluída, mostrou o X e não mostrou “Voltar ao início”; neste navegador, `window.close()` foi impedido e a orientação para fechar a aba apareceu. Esses testes não reenviaram mensagens nem consumiram outra tentativa do link real. Os 17 testes do guia e a verificação de tipos passaram após a mudança. O novo texto do e-mail e a experiência de download em um clique ainda não foram conferidos em uma segunda entrega real.

O responsável ajustou a orientação de falha: “Não foi possível iniciar o download. O acesso pode ter vencido ou atingido o limite. Após o prazo de sete dias, acesse b2bnutris.com, preencha seu e-mail e solicite o e-book novamente.” O domínio aparece como link clicável, em negrito e sem sublinhado. O prazo consta porque repetir o cadastro dentro da janela atual não repõe as três tentativas.

Os botões principais dos dois e-mails passaram a ocupar a largura do conteúdo, com cantos arredondados, rótulo em maiúsculas e sem sublinhado. O descadastro permanece como link de texto. A alteração foi validada no código, sem novo envio real ou publicação.

O responsável decidiu que o Sheets será a fonte de verdade do guia. A aba visível mantém as onze colunas e uma aba oculta `Guia Estado` guarda o estado técnico necessário para tokens, idempotência e histórico de envios. O Redis permanece apenas como trava temporária do fluxo do guia; a consulta à supressão da newsletter antiga continua separada. Alterações manuais de `downloads_utilizados`, `acesso_expira_em` e `novidades_status` passam a valer na próxima operação do endereço. Escrever `reenviar` em `envio_confirmacao` ou `envio_material` solicita uma nova tentativa na próxima operação. Preencher `confirmado_em` pode confirmar administrativamente e acionar o e-mail do material. Essas ações não são disparadas só pela edição da célula.

A aba técnica `Guia Estado` foi criada com os cabeçalhos `subject` e `state_json`, confirmados por leitura da API. O responsável excluiu os registros de teste da aba visível; o estado correspondente foi removido do Redis. Uma nova solicitação de teste gerou outra linha e um estado no adaptador anterior; após autorização do responsável, a linha foi excluída e o estado removido. As duas abas estavam sem registros na conferência final. O ambiente local usa `GUIDE_SHEETS_SOURCE_OF_TRUTH=true`. Os 23 testes isolados do guia, a verificação de tipos e o build passaram, mas ainda não houve novo teste integrado de pedido, confirmação e download com o Sheets como fonte de verdade. A supressão antiga da newsletter não foi alterada.

### Decisão posterior: retirar Redis do fluxo do guia — 2026-12-02

O estado do guia continua nas abas `Guia Antes da Consulta` e `Guia Estado`. O runtime do guia não usa mais Redis para ler estado, coordenar operações ou limitar pedidos por IP. O limite de novos pedidos por endereço, a idempotência, a validação de origem e a confirmação de e-mail permanecem. Newsletter e contato continuam usando a integração Redis compartilhada já existente. A remoção do lock permite que operações concorrentes no mesmo endereço leiam ou sobrescrevam estado uma da outra; o responsável aceitou esse risco para simplificar o fluxo.

Links legados que ainda tenham estado no Sheets continuam seguindo sua janela e o limite anterior. Esta mudança não converte estados existentes em acessos permanentes e não altera o estado externo. A evidência atual de Production indica `GUIDE_SHEETS_SOURCE_OF_TRUTH=true`; uma consulta read-only à DB Upstash indicada anteriormente encontrou zero chaves do padrão do guia, mas não comprovou que essa seja a DB conectada às variáveis protegidas da Vercel.

## 12. Decisão posterior sobre recadastro e descadastro do guia

Em 2026-11-30, o responsável definiu que cada novo envio aceito do formulário, que exige autorização explícita, representa um novo consentimento para este fluxo. A decisão substitui as frases anteriores das seções 6.1 e 7 que impediam a reativação após descadastro. A decisão de implementação correspondente está em [decisoes-implementacao.md](decisoes-implementacao.md#decisao-posterior-sobre-recadastro-de-novidades-no-guia-2026-11-30).

Ao aceitar um novo pedido, a aplicação atualiza a versão e o horário da autorização vigente e define novidades como `pendente`. Se o status anterior era `ativo` ou `descadastrado`, `novidades_alterado_em` recebe o horário do novo pedido. Se já estava `pendente`, o horário da última mudança de status é preservado. A supressão antiga da newsletter não bloqueia nem substitui essa autorização nova; este fluxo não apaga nem altera o registro legado.

Somente a confirmação da solicitação mais recente muda `pendente` para `ativo`. A confirmação de uma solicitação anterior pode completar sua entrega do guia, mas não ativa a autorização registrada por um pedido posterior.

Cada e-mail inclui um link de descadastro vinculado à solicitação que o emitiu. O link só pode descadastrar quando essa solicitação continua sendo a mais recente. Um novo pedido torna inválidos os links anteriores; o link da solicitação vigente continua permitindo descadastrar novidades. O descadastro não revoga o acesso ao PDF já emitido.

Esta regra se aplica à preferência de novidades no fluxo do guia. Ela não reativa a inscrição na rota antiga da newsletter, não remove supressões legadas dessa rota e não habilita campanhas. Nenhuma campanha pode inferir autorização apenas de um registro histórico sem conciliar o consentimento e os descadastros aplicáveis.

Fechar o modal da solicitação reinicia o formulário. Ao reabri-lo, a pessoa pode enviar novamente o mesmo endereço e registrar um novo consentimento explícito. A chave de idempotência continua protegendo uma repetição técnica do mesmo envio.

## 13. Registros individuais por solicitação

Cada solicitação aceita ocupa uma linha própria nas abas `Guia Antes da Consulta` e `Guia Estado`, identificada pelo mesmo `solicitacao_id`. O e-mail pode se repetir. A contagem de retornos corresponde à quantidade de IDs de solicitação distintos, sem interpretar quebras de linha em uma célula.

A aba visível começa com as colunas `solicitacao_id`, `email` e `solicitacao_em`, seguidas pela versão e horário do consentimento, confirmação, situação de novidades, resultados de envio, expiração e quantidade de downloads. Cada linha descreve uma solicitação. A situação de novidades pertence à solicitação correspondente; a situação vigente do endereço é a da solicitação mais recente.

A aba técnica começa com `registro_id`, `tipo`, `subject` e `state_json`. Uma linha `estado` por endereço contém o estado operacional agregado usado pelo serviço. Uma linha `solicitacao` por pedido contém o respectivo registro e compartilha o ID com a linha visível. `subject` continua sendo o hash do endereço e serve para localizar o estado agregado, não para deduplicar pedidos.

A janela de acesso e o saldo de até três downloads continuam compartilhados por endereço durante os sete dias vigentes. A projeção visível repete a expiração e o saldo atuais nas linhas daquele endereço. Um novo pedido dentro da janela não cria outro limite nem altera o vencimento.

No carregamento do estado, a aplicação confere se cada pedido agregado tem uma linha técnica e uma linha visível com o mesmo ID. Registros ausentes, duplicados ou sem estado agregado bloqueiam a operação para conferência, em vez de associar linhas apenas pelo e-mail.

## 14. Evolução do acesso e da contagem — decisão de 2026-11-30

O formulário, a confirmação obrigatória do endereço e o consentimento atual permanecem iguais. A confirmação válida envia a mensagem de entrega com um link para o PDF no Blob privado; o PDF não é anexado. Novos links não têm expiração automática, admitem downloads repetidos e podem ser encaminhados. Os textos de entrega e as páginas aplicáveis não anunciam prazo de expiração nem acrescentam explicações sobre compartilhamento ou permissões.

A revogação administrativa invalida o identificador de acesso, portanto também invalida todas as cópias do mesmo link. Para um acesso permanente, a ação operacional é escrever `revogar` em `acesso_expira_em` na linha mais recente e deixar o serviço processar a alteração. O valor projetado passa a ser `revogado`. A regra não concede um procedimento público de revogação.

Registros antigos sem a nova lista `accesses` continuam sendo interpretados como legados: preservam a data de vencimento e o limite anterior de três inícios de transferência. Um link legado já vencido continua inválido e uma nova autorização depende de novo pedido e confirmação. O estado legado e seu uso permanecem preservados; a emissão de um acesso novo não o converte.

Para novos acessos, o serviço não incrementa a contagem ao abrir o PDF. A página lê a resposta completa como `Blob`, compara o tamanho com `Content-Length` quando disponível e então envia uma confirmação idempotente com identificador aleatório por transferência. A confirmação é associada ao endereço e ao identificador do link de origem. Ela significa que o navegador terminou a leitura do corpo; não prova que o navegador salvou o arquivo em disco. O endpoint de confirmação não devolve token assinado. Se a resposta do PDF falhar antes da leitura completa, ou se a leitura do corpo for interrompida, não há confirmação. Se a chamada posterior de confirmação falhar, o arquivo ainda pode ser entregue, mas a métrica pode ficar incompleta; a página informa essa diferença.

O estado técnico registra o identificador aleatório e o acesso de origem antes de liberar o corpo, e marca esse registro como concluído apenas após a confirmação do navegador. Isso permite rejeitar confirmações sem uma transferência aberta e evita contagem duplicada. A planilha visível mantém o esquema existente: links permanentes mostram `permanente` ou `revogado`, e `downloads_utilizados` apresenta downloads concluídos para o acesso novo; registros legados mantêm a projeção do contador de tentativas que protege sua regra anterior. A coluna não é usada para bloquear acesso permanente. O estado técnico de `Guia Estado` é a fonte do histórico de confirmações; Sheets e estado operacional devem ser conciliados antes de retomar uma operação após escrita incerta.

Não foi definida retenção para os registros de transferência, inclusive os iniciados sem confirmação; não há limpeza automática nesta mudança e o histórico existente permanece. Uma decisão futura deverá comparar: (a) manter o histórico associado ao endereço sem prazo definido, com maior capacidade de auditoria e maior exposição de dados; (b) apagar identificadores individuais após um prazo aprovado, reduzindo o histórico pessoal e a capacidade de conferir duplicidades antigas; ou (c) reter somente totais agregados depois de um período individual aprovado, com menor rastreabilidade. O prazo e a regra de transição seguem pendentes.
