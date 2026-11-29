# Diagnóstico da captação, confirmação de e-mail e entrega do guia

> Este diagnóstico registra o levantamento anterior à implementação. O código local e as validações posteriores estão no capítulo 11 da [especificação](../especificacao-fluxo-guia-email.md). As ausências descritas abaixo pertencem ao estado investigado.

## Objeto da investigação

O fluxo completo do guia “Antes da Consulta” ainda não está implementado. A investigação identifica a infraestrutura existente de e-mail e persistência e sua relação com o modal apresentado na home.

## Contexto

O responsável quer coletar e-mail para entregar o material gratuito, com uma mensagem inicial de confirmação e uma segunda mensagem após verificar o endereço. O formulário de contato deixa de ser seu objetivo de coleta.

Inicialmente, o responsável definiu guardar o PDF e os registros da solicitação, entregar um link de download no segundo e-mail e oferecer novidades por escolha separada. O Google Sheets está confirmado para os registros. O responsável criou um Blob privado para o PDF; a ligação com a aplicação e a disponibilização do arquivo continuam pendentes.

Em 2026-11-29, o responsável pediu concentrar a captação no formulário do guia, sem formulário separado de newsletter. Pediu uma mensagem de autorização no primeiro formulário para entregar o material e receber informações da B2B Nutris. Um único e-mail de confirmação deve anteceder o segundo e-mail com o link. A obrigatoriedade da autorização para novidades não ficou explícita.

Na resposta posterior à pergunta sobre novidades opcionais, o responsável escolheu vincular guia e novidades na mesma autorização. A [especificação do fluxo](../especificacao-fluxo-guia-email.md) registra essa escolha, o texto proposto e os critérios de teste, sem representar implementação ou validação de privacidade.

O responsável também escolheu um link individual com validade e a ativação das novidades somente após confirmar o endereço, quando houver adesão separada. A desativação de novos recebimentos pela API de contato foi solicitada, preservando código e registros existentes. Essas escolhas descrevem o comportamento esperado; não foram implementadas nesta investigação.

O responsável definiu até três downloads por e-mail no prazo de sete dias, sem reiniciar o limite ao preencher novamente. Também solicitou uma única coluna com o histórico completo de datas e horários dos preenchimentos, permitindo derivar a quantidade. A confirmação do endereço terá validade de 24 horas, e cada nova solicitação exigirá nova confirmação. A preferência de novidades já registrada deve ser preservada.

Os sete dias começam na emissão do primeiro link. Novos preenchimentos durante esse período não reiniciam o prazo nem o limite. Depois do vencimento, uma nova solicitação confirmada abre outro período de sete dias.

O responsável levantou uma área administrativa para enviar o PDF como alternativa e perguntou sobre links individualizados por destinatário. A área administrativa e a disponibilização do arquivo são possibilidades em discussão, sem implementação autorizada nesta investigação.

O responsável informou ter selecionado `gru1`, São Paulo, para o armazenamento e esclareceu que o visitante não deve precisar de conta, senha ou login. A autenticação do servidor no Blob privado e a autorização temporária presente no link do visitante são responsabilidades distintas na especificação.

O responsável reafirmou Blob para o PDF e Sheets para os registros. Pediu preparar marca d’água e estudar um webhook pela abertura do PDF. A investigação desse objeto está no [diagnóstico de marca d’água e rastreamento](marca-dagua-rastreamento-pdf-guia.md); nenhuma dessas funções foi implementada nesta análise.

Em 2026-11-29, o responsável retirou o rastreamento de abertura do escopo e pediu uma aba específica para o material, preservando Contato e Newsletter e limitando as colunas ao necessário. A estrutura proposta pertence ao capítulo 6.1 da especificação; nenhuma aba foi criada pelo agente.

A investigação local de 2026-11-28 foi complementada por leitura do painel Vercel em 2026-11-29. Código, comportamento no navegador e testes isolados foram examinados. O agente não alterou a aplicação, enviou mensagens, criou armazenamento ou inspecionou credenciais de produção. O responsável criou o Blob manualmente, e o agente verificou o resultado.

## Evidências examinadas

- Captura enviada nesta conversa: modal “Receba o guia Antes da Consulta”, com aviso explícito de prévia sem envio nem registro.
- `web/components/home-hero-interaction.tsx:49-85` e `web/components/guide-capture-form.tsx:12-100`: abertura do modal, campo de e-mail e comportamento do botão Continuar.
- `web/app/page.tsx:260-279`: FAQ sobre o guia e seção de contato sem formulário.
- `web/app/api/newsletter/route.ts` e `web/app/api/contato/route.ts`: entradas dos dois formulários existentes. Inventário de `web/app/api/`: nenhuma rota específica de solicitação, confirmação ou entrega do guia.
- `web/components/local-test-forms.tsx:44-122`: componentes antigos de newsletter e contato, chamadas às APIs e tratamento das respostas.
- `web/lib/forms/handler.ts:22-125` e `web/lib/forms/submissions.ts:3-33`: validação, persistência, coordenação e envio dos formulários existentes.
- `web/lib/forms/sheets.ts:3-17,45-86` e `web/lib/forms/shared-kv.ts:3-82`: contratos do Sheets e coordenação no Upstash Redis.
- Google Sheets, leitura em 2026-11-29: metadados da planilha `B2B-Nutris` e intervalos `Newsletter!A1:F1` e `Contato!A1:G1`, sem leitura dos registros pessoais. A planilha possui apenas essas duas abas; os cabeçalhos preenchidos correspondem aos contratos em `web/lib/forms/submissions.ts`. A comparação local confirmou que `GOOGLE_SHEETS_ID` aponta para essa planilha; somente correspondência e presença das credenciais foram verificadas, sem expor valores ou testar a autenticação da aplicação.
- `web/lib/forms/email.ts:4-84`: transporte Lark SMTP e mensagens de newsletter e contato.
- `web/lib/forms/unsubscribe.ts:13-27` e `web/app/api/newsletter/unsubscribe/route.ts:10-26`: token assinado para descadastro e supressão no Redis.
- `web/data/home-books.ts:12-39`, `web/app/ebooks/[slug]/page.tsx:94-103` e `web/lib/sample-pdf.ts:5-15`: cadastro gratuito do guia e amostra autorizada.
- `ebooks/00 - Antes da Consulta.pdf` e `web/public/samples/antes-da-consulta.pdf`: presença, tamanho e número de páginas verificados com `stat` e `pdfinfo`.
- `docs/decisoes-implementacao.md:16-33,41-52,82-99`, `docs/roteiro.md:365-396` e `README.md`: decisões, relatos de validação e divergências entre documentação e código.
- `docs/analise-diagnostico/guia-antes-da-consulta-materiais.md`: registro anterior sobre os materiais, com informações de catálogo e amostra que divergem do checkout atual.
- `web/tests/run-forms.cjs` e `web/tests/forms.test.cjs`: execução de `npm run test:forms`, com 12 testes aprovados e nenhum reprovado. O runner usa compilação temporária e adaptadores simulados.
- Navegador em `http://localhost:3000/`: abertura do modal, preenchimento com `diagnostico@example.com` e clique em Continuar. A observação das entradas de recursos após o clique não encontrou chamadas a `/api/`.
- Consultas somente leitura à Vercel por `list_teams`, `get_team` e `get_project`: projeto `b2b-nutris` localizado na equipe `christian-goncalves-projects`. As respostas disponíveis não informaram plano, cota ou permissões específicas de Blob.
- Vercel CLI 50.28.0: consultas GET de equipe e armazenamento interrompidas por ausência de credenciais existentes. Nenhum login ou provisionamento foi realizado.
- A tentativa de acessar o painel pelo navegador conectado retornou `The browser access host is unavailable`, sem fornecer abas disponíveis.
- Playwright em 2026-11-29: o painel autenticado identificou a equipe `christian-goncalves-projects` como Hobby. A página [Storage da equipe](https://vercel.com/christian-goncalves-projects/~/stores) apresentou o cartão Blob com a ação Create.
- A página [Blob Storage Usage](https://vercel.com/christian-goncalves-projects/~/usage/blob-storage?period=daily) exibiu armazenamento total de 0 B no período apresentado pelo painel. Isso não comprova os consumos de transferência e operações.
- A revisão automática bloqueou o clique em Create no cartão Blob por possível provisionamento de recurso externo. A configuração privada e a criação efetiva não foram executadas. O responsável se disponibilizou a realizar cliques necessários.
- O responsável relatou criação e depois apresentou uma captura do diálogo Create Blob Store: nome vazio, região Washington, D.C. (`iad1`), acesso Private selecionado e botão final desabilitado. Essa captura demonstra configuração em aberto, sem comprovar criação concluída.
- A leitura posterior do [Blob criado pelo responsável](https://vercel.com/christian-goncalves-projects/~/stores/blob/store_BWczKDEQ4455ffDr/manage-blobs) confirmou nome `b2b-nutris`, acesso Private e região GRU1. O painel mostrou 0 B de 1 GB de armazenamento, 0 de 10 mil operações simples, 0 de 2 mil operações avançadas e 0 B de 10 GB de transferência.
- A aba [Projects do Blob](https://vercel.com/christian-goncalves-projects/~/stores/blob/store_BWczKDEQ4455ffDr/projects) exibiu `No connections yet`. A lista de arquivos exibiu `There are no blobs in this store yet`.
- [Vercel Private Storage](https://vercel.com/docs/vercel-blob/private-storage): disponibilidade em todos os planos, acesso conforme função na equipe e autenticação para leitura de arquivos privados.
- [Vercel Blob Pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing): franquias e cobrança do produto, sem demonstrar consumo ou saldo da conta investigada.
- [Vercel Functions runtimes](https://vercel.com/docs/functions/runtimes): disco de execução somente leitura e armazenamento temporário sem persistência entre instâncias.
- [Vercel Terms of Service, seção Hobby Plan](https://vercel.com/legal/terms): restrição do Hobby a uso pessoal ou não comercial. `docs/especificacao-seo-aeo.md`, seção 2, já registra a adequação do plano comercial como pendência antes do lançamento.
- [LGPD, artigos 5, 8 e 9](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm): consentimento livre, informado, específico, demonstrável e revogável. Esses dispositivos não determinam, isoladamente, o desenho final do checkbox desta aplicação.

## Estado observado

O modal da home apenas valida o formato do e-mail no navegador. O botão altera um estado React e mostra: “Prévia: o formato do e-mail parece válido. O envio do e-book será configurado na próxima etapa.” O componente não chama uma API.

Os endpoints de newsletter e contato existem. Seu processamento depende de `FORMS_ENABLED=true`, origem permitida e configuração dos serviços. A home atual não monta os componentes antigos desses formulários; a seção de contato mostra canais futuros.

A newsletter exige consentimento para novidades, grava o endereço com status `ativo` no Sheets e tenta enviar boas-vindas. O contato grava a mensagem, notifica a equipe e tenta enviar um aviso de recebimento ao visitante. Nenhum desses fluxos solicita verificação do endereço antes do envio seguinte.

O Sheets recebe linhas nas abas `Newsletter` e `Contato`. O Redis coordena solicitações, supressão e limite de requisições. O adaptador atual do Sheets não armazena nem recupera o arquivo PDF.

A leitura atual da planilha confirmou `Newsletter` com `email`, `consentimento`, `data_hora`, `origem`, `status`, e `Contato` com `nome`, `email`, `assunto`, `mensagem`, `data_hora`, `resolvido_em`. Não existe aba do guia. A configuração local identifica essa mesma planilha e contém as variáveis de credenciais necessárias; a leitura pelo conector não comprova o funcionamento da conta de serviço usada pela aplicação.

O módulo de e-mail contém mensagens de boas-vindas, notificação de contato e aviso de recebimento. Não contém mensagem para verificar o endereço nem mensagem com link ou anexo do guia. O token encontrado pertence ao descadastro da newsletter.

O PDF-fonte do guia existe fora de `web/public`, com 15 páginas e 4.577.567 bytes. A amostra pública separada tem cinco páginas e 731.649 bytes. O catálogo identifica o guia como gratuito e autoriza a amostra; sua página não fornece a entrega do arquivo completo.

Os 12 testes isolados passaram. As falhas de SMTP e persistência impressas durante a execução correspondem a cenários simulados esperados pela suíte. Não foram executados os testes de integração com provedores reais.

O roteiro registra aprovação dos formulários e confirmação manual de entregas em 2026-11-15. Também registra teste de contato em produção em 2026-11-16, com uma linha persistida, bloqueio da repetição e recebimento confirmado pelo responsável.

A documentação oficial informa que Blob privado está disponível em todos os planos. A entrega privada por Functions também envolve consumo de transferência da aplicação.

O armazenamento criado tem nome `b2b-nutris`, identificador `store_BWczKDEQ4455ffDr`, acesso Private e região GRU1, São Paulo. O painel confirmou as seguintes cotas no momento da leitura:

| Recurso | Uso mostrado | Limite mostrado |
| --- | --- | --- |
| Armazenamento médio | 0 B | 1 GB |
| Operações simples | 0 | 10 mil |
| Operações avançadas | 0 | 2 mil |
| Transferência Blob | 0 B | 10 GB |

A lista de arquivos está vazia e a aba de projetos mostra ausência de conexões. A criação e o modo privado estão comprovados no painel. Leitura pelo servidor, conexão ao projeto e entrega ao visitante não foram testadas.

## Análise

A infraestrutura de gravação e envio existe e possui registros de funcionamento anterior. Sua presença é compatível com o relato do responsável. O modal do guia permanece desconectado dessa infraestrutura, como demonstram o código e a interação local.

As mensagens de contato são dois envios consecutivos, para equipe e visitante. O segundo não depende de uma ação do visitante. Portanto, esse comportamento não comprova a confirmação do endereço seguida da entrega do material.

O status `ativo` da newsletter representa a inscrição simples após validação e gravação. Ele não demonstra controle da caixa postal pelo visitante. O token de descadastro também não comprova a existência de um token de confirmação com validade e consumo único.

Um formulário único e uma única mensagem de confirmação são compatíveis com o registro de finalidades distintas. A confirmação do endereço e a autorização de novidades continuam sendo fatos diferentes. Abertura da mensagem não demonstra clique de confirmação nem concede autorização por si só. O texto efetivamente apresentado e a ação da pessoa precisam sustentar o registro de consentimento.

O processamento conclui o estado no Redis antes da tentativa de envio SMTP. Se o envio falhar, retorna `emailSent: false`; o trecho examinado não registra uma entrega pendente nem agenda uma nova tentativa. Os registros atuais não descrevem os estados específicos de confirmação e entrega do guia.

O campo `emailSent` deriva do término de `sendMail`. Esse resultado não demonstra chegada à caixa de entrada, posicionamento fora do spam ou acesso ao PDF. Os relatos anteriores de recebimento são evidência histórica; a execução atual verificou apenas comportamento local e testes isolados.

A escolha de guardar o PDF e os registros envolve dois objetos distintos. O código existente cobre registros tabulares de formulários e arquivos públicos de amostra. Nenhum vínculo implementado associa uma confirmação de e-mail ao acesso ao PDF completo.

O acesso individual com validade escolhido pelo responsável também não está representado no código de entrega. A amostra pública e o arquivo completo local não demonstram controle de expiração do download. O limite solicitado de três downloads em sete dias e o histórico de preenchimentos também não estão implementados.

Uma área administrativa permite gerenciar o upload, mas sua existência não demonstra armazenamento persistente. Na execução por Vercel Functions, um upload salvo apenas em `/tmp` pertence a uma instância e se perde quando ela termina. Um arquivo incluído no build pode ser lido, mas não equivale a um arquivo persistido por upload administrativo.

Um link individual pode identificar a solicitação associada ao endereço confirmado. Isso não exige uma cópia diferente do PDF para cada pessoa. O controle de prazo e quantidade depende da aplicação; a autenticação do armazenamento privado, isoladamente, não comprova esse controle. Sem autenticação adicional do visitante, quem possuir o link também poderá utilizá-lo e consumir o limite associado.

Há documentação desatualizada no escopo examinado. README e decisões ainda listam supressão e coordenação como pendentes, enquanto o código contém esses mecanismos. O roteiro registra aprovação posterior. O plano `docs/plano-validacao-cp-05.md`, citado por esses documentos, está ausente do checkout.

O diagnóstico anterior dos materiais afirma ausência do cadastro e da amostra do guia. Ambos existem no estado atual. A conclusão daquele registro sobre a captura ainda pendente permanece compatível com o código, mas suas demais ausências não podem ser reaplicadas.

## Hipóteses avaliadas

- A infraestrutura de e-mail e coleta nunca foi implementada: descartada pelo código e pelos registros de testes anteriores.
- O modal do guia já utiliza essa infraestrutura: descartada pelo componente e pela interação no navegador, sem chamada à API.
- A confirmação enviada pelo contato verifica a titularidade do endereço: descartada pelo envio imediato, sem ação intermediária do visitante.
- O token existente já confirma a solicitação do guia: descartada pelo uso exclusivo no descadastro da newsletter.
- A configuração atual de produção continua operacional: não comprovada nesta investigação, que não exercitou Sheets, Redis ou SMTP nem realizou envios reais.
- A área administrativa, sozinha, permite persistir uploads no disco da aplicação em Vercel Functions: descartada pela documentação do runtime.
- A conta possui Blob privado criado e cota disponível: comprovada pela leitura do armazenamento criado, com uso zero nas quatro métricas exibidas. Conexão ao projeto e acesso ao arquivo ainda não foram testados.

## Diagnóstico

O projeto possui infraestrutura implementada para persistir newsletter e contato no Sheets e enviar mensagens pelo Lark SMTP, com funcionamento anterior registrado. A aplicação local passa nos 12 testes isolados existentes.

O fluxo solicitado para o guia permanece incompleto porque o modal só altera estado local. Não há processamento específico que registre sua solicitação, verifique o endereço e dispare uma segunda mensagem com acesso ao PDF completo.

O PDF completo e a amostra existem. O Blob privado para receber o PDF foi criado pelo responsável. A aplicação ainda não está conectada a ele, o arquivo não foi enviado e os estados desse novo fluxo ainda não foram implementados. O diagnóstico não identifica defeito atual de SMTP ou do Sheets, pois esses serviços não foram exercitados nesta execução.

O Sheets foi escolhido para os registros. O painel autenticado confirmou plano Hobby, criação do Blob privado, região GRU1 e cotas disponíveis. A configuração da aplicação e o acesso ao arquivo ainda não foram testados. Uma área administrativa não elimina a necessidade de armazenamento persistente para o PDF.

## Grau de certeza

Alto para o comportamento local, os contratos implementados, a presença dos arquivos e a ausência das etapas específicas do guia nos caminhos examinados. O código, a interação no navegador e os testes sustentam essas conclusões.

A operação atual em produção permanece inconclusiva. Os relatos registrados sustentam funcionamento anterior, mas não substituem uma verificação atual dos serviços e da caixa de entrada.

## Pontos ainda não comprovados

- Disponibilidade atual do Sheets, Redis e Lark nos ambientes local e publicado.
- Recebimento real da primeira mensagem, confirmação do endereço e recebimento da segunda mensagem com acesso ao PDF completo.
- Upload do PDF completo no Blob e persistência dos registros específicos do guia no Sheets.
- Conexão do Blob ao projeto, configuração dos ambientes e leitura privada pelo servidor. O armazenamento foi criado manualmente pelo responsável e permanece sem conexões ou arquivos.
- Funcionamento da janela de sete dias desde a primeira emissão e do bloqueio após três downloads por e-mail.
- Critério para contabilizar um preenchimento e funcionamento da coluna com o histórico completo de timestamps.
- Conteúdo das mensagens, regras de reenvio e prazo de conservação dos registros específicos do guia.
- Adequação do texto e comprovação do consentimento na autorização conjunta escolhida pelo responsável.
- Marca d’água da versão para entrega e viabilidade prática dos eventos de abertura, conforme investigação específica vinculada no contexto.
