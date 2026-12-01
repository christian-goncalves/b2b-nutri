import { LegalDocument } from "@/components/legal-document";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Privacidade",
  description: "Veja quais informações a B2B Nutris coleta, por que as utiliza e como exercer seus direitos de privacidade.",
  path: "/privacidade",
  indexable: false,
});

export default function PrivacyPage() {
  return (
    <LegalDocument title="Política de Privacidade" updatedAt="30 de novembro de 2026">
      <p>
        Esta política explica, em linguagem simples, como a B2B Nutris trata dados pessoais ao
        oferecer seu site, materiais gratuitos e canais de contato. O site não cria contas de
        usuário e não possui login ou senha.
      </p>

      <h2>Quem é responsável pelos dados</h2>
      <p>
        A controladora é <strong>BIANCA GONCALVES SERVICOS DE NUTRICAO LTDA</strong>, CNPJ
        <strong> 70.284.334/0001-10</strong>, responsável pela B2B Nutris.
      </p>
      <p>
        Para dúvidas sobre privacidade ou para exercer seus direitos, escreva para{" "}
        <a href="mailto:contato@b2bnutris.com">contato@b2bnutris.com</a>.
      </p>

      <h2>Quais informações são coletadas e por quê</h2>
      <ul>
        <li>
          <strong>Pedido do guia gratuito:</strong> e-mail e registros necessários para confirmar o
          endereço, enviar o material, registrar os downloads concluídos e evitar pedidos
          automatizados. A confirmação do endereço vence em 24 horas. O link de acesso não tem
          expiração automática e pode ser revogado administrativamente.
        </li>
        <li>
          <strong>Mensagens de contato:</strong> nome, e-mail, assunto e conteúdo da mensagem, para
          responder ao pedido. Evite enviar dados sensíveis ou informações de saúde que não sejam
          necessárias.
        </li>
        <li>
          <strong>Novidades e materiais:</strong> e-mail e registro da autorização, para enviar
          comunicações da B2B Nutris. Você pode cancelar o recebimento a qualquer momento pelo link
          de descadastro ou pelo canal de privacidade.
        </li>
        <li>
          <strong>Segurança do site:</strong> dados técnicos de requisição, como endereço IP tratado
          por mecanismo de proteção, para reduzir spam e abuso.
        </li>
        <li>
          <strong>Google Tag:</strong> a B2B Nutris pretende usar essa tecnologia para coletar
          informações gerais de navegação e medir o uso do site. A configuração ainda não está ativa
          no código analisado. Quando ativada, esta política será atualizada para refletir o
          funcionamento real da tag e as escolhas de privacidade disponíveis.
        </li>
      </ul>
      <p>
        Não coletamos dados de conta ou pagamento no site. Compras são encaminhadas à Hotmart, que
        processa o checkout conforme seus próprios termos e avisos de privacidade.
      </p>

      <h2>Bases legais</h2>
      <p>
        Usamos consentimento para enviar novidades quando autorizado; para atender pedidos e
        entregar o guia solicitado, tratamos os dados necessários à solicitação; e usamos dados
        técnicos mínimos para proteger o site contra abuso. Para mensagens de contato, a base
        aplicável depende do conteúdo e do contexto do pedido.
      </p>

      <h2>Onde os dados são tratados</h2>
      <p>
        Os fluxos atuais usam Google Sheets para registros, Upstash para estados operacionais e
        controles de requisição, Lark Mail para envio de mensagens e Vercel para hospedagem e
        armazenamento privado do guia. Esses fornecedores tratam dados para prestar serviços à B2B
        Nutris. A Hotmart recebe os dados necessários quando você segue para uma compra.
      </p>

      <h2>Retenção</h2>
      <p>
        Mensagens de contato resolvidas são programadas para anonimização após 12 meses. A inscrição
        para novidades permanece ativa até o descadastro; o descadastro registra uma supressão para
        evitar novos envios. Dados e históricos já associados ao pedido do guia podem permanecer
        armazenados; o prazo específico de exclusão ainda será definido e ajustado para manter
        somente o necessário. Os dados do pedido são usados para confirmar o endereço,
        disponibilizar o material e tratar solicitações relacionadas.
      </p>
      <p>
        Quando a finalidade termina, os dados são excluídos ou anonimizados, salvo quando a
        conservação for necessária para cumprir obrigação legal ou resguardar direitos.
      </p>

      <h2>Cookies e tecnologias semelhantes</h2>
      <p>
        O uso de Google Tag está planejado e poderá envolver cookies ou identificadores para medir a
        navegação no site. A configuração final e as opções de consentimento serão apresentadas
        quando essa tecnologia for ativada. Seu navegador também pode bloquear ou apagar cookies,
        embora isso possa afetar algumas funcionalidades.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode solicitar confirmação e acesso aos dados, correção, informação sobre
        compartilhamentos, eliminação ou anonimização quando cabível, portabilidade quando
        aplicável e revogação do consentimento. Envie o pedido para{" "}
        <a href="mailto:contato@b2bnutris.com">contato@b2bnutris.com</a>. A B2B Nutris poderá
        solicitar informações razoáveis para confirmar sua identidade antes de atender pedidos que
        envolvam dados pessoais.
      </p>

      <h2>Segurança e mudanças</h2>
      <p>
        A B2B Nutris adota medidas técnicas e administrativas para proteger as informações e
        restringir o acesso. Nenhum sistema conectado à internet é completamente livre de riscos.
        Esta política poderá ser atualizada para refletir mudanças no site, nos fornecedores ou nas
        exigências legais. A versão vigente será indicada nesta página.
      </p>
    </LegalDocument>
  );
}
