import { LegalDocument } from "@/components/legal-document";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Termos de uso",
  description: "Conheça as regras de uso do site, dos conteúdos e dos materiais digitais da B2B Nutris.",
  path: "/termos",
  indexable: false,
});

export default function TermsPage() {
  return (
    <LegalDocument title="Termos de Uso" updatedAt="30 de novembro de 2026">
      <h2>Sobre o site</h2>
      <p>
        A B2B Nutris apresenta materiais digitais e conteúdos informativos para nutricionistas. O
        site não oferece conta, login ou área pessoal. O guia gratuito é solicitado por formulário e
        enviado ao e-mail informado, conforme as instruções exibidas no fluxo.
      </p>

      <h2>Compras</h2>
      <p>
        As compras de materiais pagos são realizadas na Hotmart. Preço, pagamento, entrega,
        cancelamento e demais condições comerciais são apresentados na oferta e no checkout da
        Hotmart. O site da B2B Nutris não recebe pagamentos nem guarda dados de cartão.
      </p>

      <h2>Conteúdo e licença</h2>
      <p>
        Os textos, e-books, imagens, marcas e demais materiais pertencem à B2B Nutris ou a seus
        respectivos titulares. A compra de um e-book concede a licença individual descrita na
        oferta: uso pessoal pela profissional compradora para estudo e prática profissional. A
        licença não autoriza compartilhar o arquivo completo, revender o material ou criar conteúdo
        derivado sem autorização.
      </p>
      <p>
        As permissões específicas para imprimir ou compartilhar páginas pontuais devem ser
        conferidas na licença apresentada junto ao material adquirido. As condições da oferta da
        Hotmart complementam estes Termos para cada compra.
      </p>

      <h2>Uso do conteúdo</h2>
      <p>
        Os materiais têm finalidade educativa e de consulta. Eles não substituem avaliação
        individual, julgamento profissional, protocolos aplicáveis ou atendimento de saúde. A
        pessoa usuária continua responsável por avaliar a adequação das informações ao contexto de
        cada atendimento.
      </p>
      <p>
        Não é permitido tentar comprometer o funcionamento do site, contornar controles de acesso
        ou utilizar os materiais de modo que viole direitos autorais ou a licença adquirida.
      </p>

      <h2>Serviços de terceiros</h2>
      <p>
        Links de compra podem levar à Hotmart, que possui seus próprios termos e avisos de
        privacidade. A B2B Nutris não controla serviços externos vinculados pelo site.
      </p>

      <h2>Atualizações e contato</h2>
      <p>
        O site e seus conteúdos podem ser atualizados ou ficar temporariamente indisponíveis. Estes
        Termos podem ser revistos; a versão vigente será indicada nesta página. Dúvidas sobre o
        site, estes Termos ou privacidade podem ser enviadas para{" "}
        <a href="mailto:contato@b2bnutris.com">contato@b2bnutris.com</a>.
      </p>
    </LegalDocument>
  );
}
