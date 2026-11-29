# Diagnóstico da marca d’água e do rastreamento do PDF do guia

## Objeto da investigação

A marca d’água é tecnicamente possível. Um aviso automático de cada abertura do arquivo baixado, em qualquer dispositivo, não tem garantia sustentada pelas evidências examinadas. A investigação diferencia identificação da cópia, acesso ao link, transferência e abertura no leitor.

## Contexto

Em 2026-11-29, após conhecer as limitações, o responsável retirou o rastreamento de abertura do escopo e direcionou o trabalho para configuração da entrega e registros. O estudo abaixo conserva suas conclusões; uma prova de conceito de abertura deixou de ser pendência do primeiro teste. A marca institucional permanece aceita.

O responsável confirmou Blob privado para o PDF e Google Sheets para os registros, por facilidade de consulta. Pediu acrescentar a preparação de marca d’água e estudar um webhook disparado pela abertura do próprio PDF.

O responsável aceitou a marca institucional e esclareceu que quer rastreabilidade sem código individual aparente. Perguntou sobre usar a mesma cor do fundo. O método de identificação não aparente ainda não foi escolhido ou testado.

Posteriormente, o responsável determinou que nenhuma marca d’água seja acrescentada antes de decidir a composição em conjunto. A pasta `ebooks/` é a fonte dos materiais e o destino das futuras versões preparadas. O PDF e a capa não foram alterados.

O fluxo existente em especificação mantém entrega por link individual e dispensa conta ou login do visitante. Um leitor dentro do site seria uma possibilidade adicional, ainda não escolhida. O estudo não altera essa experiência nem modifica o PDF-fonte.

A investigação ocorreu em 2026-11-29 e utilizou metadados locais e documentação primária. Não houve criação de watermark, inserção de scripts, instalação de dependências, conexão a receptor de webhook ou teste de leitura em dispositivos.

## Evidências examinadas

- Pedido do responsável nesta conversa: manter Blob e Sheets, preparar marca d’água e avaliar notificação de abertura do PDF.
- `ebooks/00 - Antes da Consulta.pdf`: arquivo presente, com 4.577.567 bytes e 15 páginas, conforme `stat` e `pdfinfo`. A ferramenta informou `JavaScript: no`. Isso não representa uma auditoria estrutural completa de ações, links ou marcas existentes.
- `docs/especificacao-fluxo-guia-email.md`: solicitação, confirmação, link individual, limite de três downloads em sete dias e ausência de login do visitante.
- `web/lib/`, `web/app/api/` e a especificação: a busca dirigida não encontrou implementação da nova instrumentação ou da marca solicitada.
- [Adobe: adicionar marcas d’água](https://helpx.adobe.com/acrobat/desktop/edit-documents/add-backgrounds-and-watermarks/add-watermarks.html): marca como texto ou imagem incorporada à página, com controle de opacidade, posição e páginas.
- [Adobe: acesso a conteúdo externo](https://www.adobe.com/devnet-docs/acrobatetk/tools/AppSec/external.html): conexões externas podem ser permitidas, bloqueadas ou exigir confiança e confirmação do usuário.
- [Adobe: controles de JavaScript](https://www.adobe.com/devnet-docs/acrobatetk/tools/AppSec/javascript.html): scripts podem ser desativados ou restringidos pelo leitor e por políticas administrativas.
- [Adobe PDF Embed API: eventos](https://developer.adobe.com/document-services/docs/overview/pdf-embed-api/howtodata): eventos distintos de documento aberto, página visualizada, download e renderização dentro do leitor incorporado à aplicação.

## Estado observado

O projeto contém o PDF-fonte do guia. A marca institucional foi aceita. A composição final, posição, opacidade e inclusão de código por solicitação permanecem indefinidas. A presença ou ausência de uma marca visual anterior não foi determinada nesta investigação.

O fluxo especificado termina na disponibilização do arquivo por link. Não existe evidência de um mecanismo instalado no PDF ou no site que emita o webhook solicitado. Os leitores finais utilizados pelos destinatários não foram identificados ou testados.

A documentação Adobe prevê comunicação externa em PDFs, mas também descreve bloqueios, confiança de domínio e restrições de scripts. O SDK de leitura incorporada oferece eventos de abertura e renderização dentro da aplicação que o integra.

## Análise

Uma marca institucional identifica a origem editorial do material. Um código diferente por solicitação permite associar uma cópia ao registro correspondente, se essa associação for mantida. A marca não demonstra abertura do arquivo, identidade de quem o leu ou autoria de um eventual compartilhamento.

Texto na mesma cor do fundo pode não aparecer na visualização comum, mas continua sendo conteúdo do documento. Isso não garante invisibilidade em extração, seleção ou outros modos de exibição, nem resistência à remoção. Um identificador em metadados também exige recuperação da cópia para comparação com o registro e não deve ser tratado como permanente. Essas alternativas de identificação não emitem aviso de abertura; a extração e a preservação do identificador precisam de teste no PDF derivado.

Uma chamada externa embutida depende do leitor, de suas permissões e de conectividade. Um arquivo aberto offline não pode enviar uma notificação imediata ao servidor. Bloquear JavaScript ou conexões externas também impede os mecanismos que dependem desses recursos.

Receber uma chamada de rede comprova o recebimento daquela chamada. O evento, isoladamente, não demonstra leitura humana, identidade de quem abriu o arquivo ou abrangência de todas as aberturas. A ausência de chamada também não demonstra ausência de leitura.

O evento de abertura em um leitor incorporado pertence àquela sessão na aplicação. Ele não continua acompanhando uma cópia salva e aberta em outro programa. A documentação do SDK serve como evidência de viabilidade dessa categoria de medição, sem escolher Adobe ou outro leitor para o projeto.

| Evento | O que pode demonstrar | Limite da evidência |
| --- | --- | --- |
| Acesso ao link | Requisição recebida pela aplicação | Pode vir de scanner, pré-visualização ou pessoa diferente |
| Liberação do download | Autorização e início de transferência registrados pelo servidor | Não comprova recebimento completo ou abertura posterior |
| Documento renderizado no leitor do site | Evento emitido por aquela sessão do leitor | Não comprova leitura do conteúdo nem acompanha o arquivo fora do site |
| Abertura do PDF baixado em outro programa | Depende de recurso executado pelo leitor e de acesso à rede | Sem garantia universal ou de emissão offline |
| Código na marca d’água | Associação entre a cópia e um registro, se preservada | Não emite telemetria nem comprova quem compartilhou |

## Hipóteses avaliadas

- A marca d’água pode gerar automaticamente um aviso de abertura: não sustentada. A marca visual é independente de comunicação externa.
- JavaScript ou conteúdo externo podem produzir chamadas em determinadas condições: sustentada pela documentação Adobe, com restrições de execução e rede. Nenhuma prova de conceito foi executada.
- Um PDF baixado pode garantir webhook em toda abertura e em qualquer dispositivo: descartada como garantia, pois conexão e permissões do leitor podem faltar.
- Um leitor incorporado pode expor eventos de abertura e renderização: sustentada pela documentação do SDK. Integração, cobertura dos dispositivos e recepção no servidor permanecem sem teste no projeto.

## Diagnóstico

A marca d’água é viável como identificação visual e pode receber um código individual se essa modalidade for escolhida. Sua criação exige definição da composição e validação do PDF derivado, sem sobrescrever o original.

O rastreamento automático universal do arquivo baixado não é comprovável com os mecanismos examinados. Scripts e conteúdo externo podem funcionar em cenários específicos, sujeitos a bloqueio e ausência de rede. Um leitor controlado pelo site permite estudar eventos daquela sessão, mas não mede aberturas posteriores da cópia baixada.

## Grau de certeza

Alto para a possibilidade de marca visual e para a impossibilidade de garantir notificação imediata quando não há rede ou quando a comunicação é bloqueada. Alto para a existência de eventos documentados no SDK de leitura incorporada.

Baixo para a cobertura prática de qualquer rastreador embutido neste projeto. Não houve teste nos leitores ou dispositivos dos destinatários, nem prova de conceito com receptor de eventos.

## Pontos ainda não comprovados

- Texto, posição, opacidade, páginas e legibilidade da composição final.

Identificação individual, leitura adicional pelo site e webhook de abertura não integram o primeiro teste conforme a delimitação da especificação. A cobertura desses mecanismos permanece sem prova de conceito e não é requisito para continuar a entrega por e-mail.
