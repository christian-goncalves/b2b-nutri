# Diagnóstico das capas originais e das amostras de e-books

## Objeto da investigação

Identificar como os sete PDFs originais, as capas exibidas pelo sistema e as amostras públicas estão relacionados no estado local do projeto.

## Contexto

O responsável confirmou que os sete PDFs em `ebooks/` são a fonte de verdade. Também confirmou que a capa correspondente já existente no sistema deve substituir a primeira página de cada PDF original, que cada amostra deve conter três páginas incluindo a capa e que as demais páginas dos originais devem permanecer como estão.

Este documento registra o estado encontrado antes da substituição das capas e da redução das amostras.

## Evidências examinadas

- `ebooks/00 - Antes da Consulta.pdf` a `ebooks/06 - Guia de Suplementação Na Prática Clínica.pdf`: sete arquivos originais; `pdfinfo` informou entre 11 e 48 páginas. As primeiras páginas foram renderizadas e comparadas visualmente com as capas do sistema.
- `web/public/images/books/00-antes-da-consulta.png` a `06-guia-pratico-de-suplementacao-na-pratica-clinica.png`: sete imagens de capa, todas com 1448 × 1086 pixels.
- `web/data/home-books.ts:1-7,12-178`: o catálogo importa as sete capas e associa cada uma a um produto; cada produto também referencia um PDF de amostra separado.
- `web/types/home-book.ts:10-35`: o tipo `HomeBook` tem campos separados para `cover` e `samplePdf`, sem campo para caminho do PDF original.
- `web/lib/sample-pdf.ts:5-14` e `web/components/sample-reader.tsx:5-25`: o leitor exige cinco páginas renderizadas e apresenta a contagem fixa “de 5”.
- `web/public/samples/`: sete PDFs de amostra, todos com cinco páginas, e sete diretórios com cinco imagens WebP cada.
- `amostras-revisao/`: seis PDFs de amostra com cinco páginas; não há arquivo para “Antes da Consulta”.
- `docs/decisoes-implementacao.md:35-37,63-72,92-98`: a decisão registrada anteriormente menciona seis e-books e amostras de cinco páginas.
- `docs/roteiro.md:175-211`: o roteiro exige amostras autorizadas separadas, proíbe disponibilizar PDFs comerciais completos na pasta pública e pede associação correta entre capas e materiais.

## Estado observado

A pasta `ebooks/` contém sete originais com 15, 11, 11, 12, 31, 48 e 37 páginas, respectivamente. As primeiras páginas dos sete PDFs exibem capas diferentes das sete imagens atualmente cadastradas no sistema. Os nomes e a sequência dos arquivos permitem associar cada imagem de capa ao original correspondente.

As sete imagens cadastradas medem 1448 × 1086 pixels. As primeiras páginas dos PDFs têm formatos distintos: cinco medem 1440 × 810 pontos e duas medem 842,25 × 595,5 pontos. A inspeção limita essa comparação às primeiras páginas.

O cadastro associa `cover` e `samplePdf` ao produto, mas não registra o caminho do original em `ebooks/`. O validador e o leitor fixam cinco páginas para cada amostra. O diretório público contém sete amostras, enquanto `amostras-revisao/` contém seis.

## Análise

O vínculo atual do catálogo é entre o registro do produto e uma imagem de capa separada, além de outro caminho para a amostra. O modelo não representa o vínculo do produto com seu PDF original em `ebooks/`; por isso, o original não é a referência explícita para a capa ou para a amostra no cadastro.

A capa que aparece na primeira página de cada PDF original difere visualmente da imagem de capa usada pelo sistema. Portanto, o catálogo e os PDFs originais mostram capas diferentes para os mesmos sete materiais.

O comportamento de cinco páginas está codificado tanto na disponibilidade da amostra quanto na interface do leitor. A decisão anterior também registra cinco páginas e seis materiais. O código local já contém sete produtos e sete amostras públicas, o que revela divergência entre o registro de decisão e o estado do catálogo.

## Diagnóstico

As capas do sistema estão associadas aos produtos do catálogo, mas os PDFs originais em `ebooks/` não têm associação explícita no modelo de dados. Os sete originais ainda exibem capas diferentes das imagens cadastradas. As amostras públicas atuais têm cinco páginas; o diretório de revisão tem seis arquivos, enquanto o catálogo e a pasta pública abrangem sete produtos.

## Grau de certeza

Alto para a quantidade, paginação, dimensões das primeiras páginas, capas visíveis e vínculos registrados no código, verificados nos arquivos locais e nas implementações citadas.

## Pontos ainda não comprovados

- Não foi verificado se as sete amostras atuais reproduzem exatamente as páginas correspondentes dos PDFs em `ebooks/`.
- Não foram inspecionadas as dimensões de todas as páginas internas dos sete originais.
- A disponibilidade e o conteúdo publicados em produção não foram verificados.
