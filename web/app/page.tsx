import Image from "next/image";
import Link from "next/link";
import { BookCard } from "@/components/book-card";
import { GuideCaptureAction } from "@/components/guide-capture-action";
import { HomeHeroInteraction } from "@/components/home-hero-interaction";
import { HomeHistorySection } from "@/components/home-history-section";
import { HomeLibraryArticles } from "@/components/home-library-articles";
import { HomeSolutionSections } from "@/components/home-solution-sections";
import { SectionHeading } from "@/components/section-heading";
import { homeShowcaseBooks } from "@/data/home-books";
import { createPageMetadata } from "@/lib/seo";

type HomeEditorialHeadingProps = {
  id: string;
  eyebrow: string;
  titleLead: string;
  titleEmphasis: string;
  description: string;
};

function HomeEditorialHeading({ id, eyebrow, titleLead, titleEmphasis, description }: HomeEditorialHeadingProps) {
  return (
    <header className="home-solution__heading home-editorial-heading">
      <p className="home-solution__eyebrow">{eyebrow}</p>
      <h2 className="home-solution__title" id={id}>
        <span>{titleLead}</span>{" "}
        <em>{titleEmphasis}</em>
      </h2>
      <p className="home-solution__intro">{description}</p>
    </header>
  );
}

export const metadata = createPageMetadata({
  title: "Materiais de nutrição para prática clínica",
  description: "E-books e conteúdos de nutrição organizados por tema para apoiar a prática clínica.",
  path: "/",
});

export default function HomePage() {
  return (
    <main>
      <section className="section--hero home-section home-hero" aria-labelledby="hero-title">
        <div className="site-container home-hero__layout">
          <div className="home-hero__copy">
            <span className="hero-eyebrow">Soluções para Nutricionistas</span>
            <h1 id="hero-title">
              Você cuida de cada paciente.{" "}
              <span
                className="home-hero__highlight home-hero__highlight--light-20"
                style={{ marginTop: "20px" }}
              >
                Aqui, cuidamos do seu conhecimento.
              </span>
            </h1>
            <p>
              Chega de <strong>perder tempo</strong> procurando informações entre arquivos e pesquisas intermináveis. A B2B Nutris reúne <strong>guias e materiais práticos</strong> para você ganhar agilidade, organizar seu conhecimento e focar no que realmente importa: <strong>seus atendimentos</strong>.
            </p>
            <div className="home-hero__actions">
              <HomeHeroInteraction />
            </div>
          </div>
          <figure className="home-hero__visual">
            <div className="home-hero__page home-hero__page--back" aria-hidden="true">
              <Image src="/images/home-guide-poster-back-consultorio.png" alt="" width={1055} height={1491} sizes="(max-width: 767px) 72vw, 29vw" />
            </div>
            <div className="home-hero__page home-hero__page--front">
              <Image
                src="/images/home-guide-poster-front-antes-da-consulta.png"
                alt="Capa do e-book Antes da Consulta em um tablet, ao lado de anotações sobre motivo, rotina e expectativas para a consulta."
                width={1055}
                height={1491}
                sizes="(max-width: 767px) 82vw, 34vw"
                preload
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="home-credibility" aria-label="Credibilidade da B2B Nutris">
        <ul className="home-credibility__list">
          <li>
            <strong>Autoria profissional</strong>
            <span>Bianca Gonçalves</span>
          </li>
          <li>
            <strong>Base científica</strong>
            <span>Referências nos materiais</span>
          </li>
          <li>
            <strong>Aplicação clínica</strong>
            <span>Guias e ferramentas</span>
          </li>
          <li>
            <strong>Biblioteca digital</strong>
            <span>Artigos organizados</span>
          </li>
        </ul>
      </section>

      <section className="home-section section--contact home-problem" aria-labelledby="problem-title">
        <div className="site-container home-problem__layout">
          <div className="home-problem__copy">
            <span className="section-heading__eyebrow">Talvez você se reconheça</span>
            <h2 className="home-problem__title" id="problem-title">
              Você estudou para cuidar de pessoas,
              <em style={{ marginTop: "10px" }}>não para perder tempo procurando informações.</em>
            </h2>
            <p className="home-problem__intro">
              Artigos, publicações, aulas e materiais se acumulam em lugares diferentes. Quando você precisa consultar uma informação, nem sempre lembra onde está — e acaba procurando de novo.
            </p>
            <ul className="home-problem__points">
              <li>
                <svg className="home-problem__point-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect className="home-problem__point-icon-back" x="8.5" y="2.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M12 7h5M12 10h5" />
                  <rect className="home-problem__point-icon-front" x="3.5" y="6.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M7 11h5M7 14h5M7 17h3" />
                </svg>
                <span>O conteúdo fica dividido entre publicações salvas, PDFs, grupos e anotações.</span>
              </li>
              <li>
                <svg className="home-problem__point-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect className="home-problem__point-icon-back" x="8.5" y="2.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M12 7h5M12 10h5" />
                  <rect className="home-problem__point-icon-front" x="3.5" y="6.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M7 11h5M7 14h5M7 17h3" />
                </svg>
                <span>Na hora de consultar, você nem sempre lembra onde guardou a informação.</span>
              </li>
              <li>
                <svg className="home-problem__point-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect className="home-problem__point-icon-back" x="8.5" y="2.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M12 7h5M12 10h5" />
                  <rect className="home-problem__point-icon-front" x="3.5" y="6.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M7 11h5M7 14h5M7 17h3" />
                </svg>
                <span>Para encontrar um detalhe, às vezes precisa rever materiais extensos.</span>
              </li>
              <li>
                <svg className="home-problem__point-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect className="home-problem__point-icon-back" x="8.5" y="2.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M12 7h5M12 10h5" />
                  <rect className="home-problem__point-icon-front" x="3.5" y="6.5" width="12" height="15" rx="1.5" />
                  <path className="home-problem__point-icon-lines" d="M7 11h5M7 14h5M7 17h3" />
                </svg>
                <span>Estratégias que estudou podem acabar esquecidas durante o atendimento.</span>
              </li>
            </ul>
            <p className="home-problem__bridge">
              <span>
                Não significa que você estudou pouco. Com tanto conhecimento disperso,
              </span>
              <em style={{ marginTop: "10px" }}>
                Encontrar a informação certa na hora da consulta é que pode ser difícil.
              </em>
            </p>
          </div>

          <figure className="home-problem__visual" aria-labelledby="problem-visual-caption">
            <span className="home-problem__paper home-problem__paper--article" aria-hidden="true">
              <span>ARTIGOS SALVOS</span><i /><i /><i /><i />
            </span>
            <span className="home-problem__paper home-problem__paper--notes" aria-hidden="true">
              <span>ANOTAÇÕES</span><i /><i /><i />
            </span>
            <div className="home-problem__cover home-problem__cover--back" aria-hidden="true">
              <Image src="/images/books/04-guia-visual-das-vitaminas.png" alt="" width={800} height={1100} sizes="(max-width: 720px) 32vw, 16vw" />
            </div>
            <div className="home-problem__question">
              <span>NA HORA DA CONSULTA</span>
              <p>Onde anotei? Não encontro!</p>
              <b aria-hidden="true">?</b>
            </div>
            <div className="home-problem__cover home-problem__cover--front">
              <Image src="/images/books/03-da-escuta-a-conduta.png" alt="Capa de Da Escuta à Conduta, um material da biblioteca B2B Nutris." width={800} height={1100} sizes="(max-width: 720px) 42vw, 21vw" />
            </div>
            <figcaption id="problem-visual-caption"></figcaption>
          </figure>
        </div>
      </section>

      <HomeSolutionSections />

      <section className="home-section section--featured home-library-selection" id="ebooks-em-destaque" aria-labelledby="featured-title">
        <div className="site-container">
          <HomeEditorialHeading
            id="featured-title"
            eyebrow="Seleção da biblioteca"
            titleLead="E-books em"
            titleEmphasis="destaque"
            description="Explore mapas para o raciocínio clínico, estratégias para a consulta e fichas de vitaminas."
          />
          <div className="book-grid">
            {homeShowcaseBooks.map((book) => <BookCard key={book.id} book={book} />)}
          </div>
          <div className="home-section__action">
            <Link href="/ebooks" className="btn btn--primary">Explorar todos os e-books</Link>
          </div>
        </div>
      </section>

      <HomeLibraryArticles />

      <section className="home-section section--about home-about-author" id="sobre" aria-labelledby="about-title">
        <div className="site-container">
          <div className="about-layout">
            <div className="about-photo">
              <Image
                src="/images/bianca-home.png"
                alt="Bianca Gonçalves"
                width={1122}
                height={1402}
                sizes="(max-width: 720px) 80vw, 320px"
                style={{ width: "100%", height: "auto", objectFit: "contain" }}
              />
            </div>
            <div className="about-copy">
              <HomeEditorialHeading
                id="about-title"
                eyebrow="Conheça a autora"
                titleLead="Conheça"
                titleEmphasis="Bianca Gonçalves"
                description="Bianca Gonçalves é nutricionista clínica (CRN-3 89451/P), formada pela Universidade Paulista (UNIP) e pós-graduada em Neurociência e Comportamento Alimentar pela PUC Campinas. Possui formação em Mindful Eating e atua em atendimentos particulares on-line, considerando a alimentação, o comportamento, o sono e as emoções em sua prática."
              />
            </div>
          </div>
        </div>
      </section>

      <HomeHistorySection />

      <section className="home-section section--featured home-faq" aria-labelledby="faq-title">
        <div className="site-container">
          <HomeEditorialHeading
            id="faq-title"
            eyebrow="Dúvidas frequentes"
            titleLead="O que você deve estar"
            titleEmphasis="se perguntando"
            description=""
          />
          <div className="home-faq__list">
            <details className="home-faq__item">
              <summary>Para quem são os materiais?</summary>
              <p>O público varia conforme o material. Os e-books informam seu público específico nas respectivas páginas; há títulos voltados a profissionais de nutrição e outros também destinados a estudantes da área.</p>
            </details>
            <details className="home-faq__item">
              <summary>O que encontro em cada e-book?</summary>
              <p>Os conteúdos variam por título. As páginas individuais apresentam descrição, destaques e público de cada material para você consultar antes de escolher.</p>
            </details>
            <details className="home-faq__item">
              <summary>Posso ver uma amostra?</summary>
              <p>Alguns e-books têm amostras autorizadas para visualização. A disponibilidade aparece na página de cada material.</p>
            </details>
            <details className="home-faq__item">
              <summary>Como faço para comprar um e-book?</summary>
              <p><strong>Pendente:</strong> os links individuais de compra na Hotmart ainda não foram informados. As condições de compra e entrega também não estão confirmadas.</p>
            </details>
            <details className="home-faq__item">
              <summary>Como funciona o guia Antes da Consulta?</summary>
              <p>Informe seu e-mail, marque a autorização e confirme o endereço pela mensagem recebida. Depois da confirmação, outra mensagem traz o link do guia, com até três downloads em sete dias e sem necessidade de criar conta.</p>
            </details>
          </div>
        </div>
      </section>

      <section className="home-section home-final-cta" aria-labelledby="final-cta-title">
        <div className="home-final-cta__container">
          <p className="home-solution__eyebrow home-final-cta__eyebrow">Conhecimento para cuidar</p>
          <h2 className="home-solution__title home-final-cta__title" id="final-cta-title">
            Conhecimento que apoia <em>um bom atendimento.</em>
          </h2>
          <p className="home-solution__intro home-final-cta__description">
            Guias e e-books para organizar o estudo, aprofundar a investigação clínica e levar conhecimento para cada consulta.
          </p>
          <div className="home-final-cta__relative">
            <aside className="home-final-cta__card" aria-label="Prévia do guia gratuito Antes da Consulta">
              <p className="home-final-cta__card-title">Antes da Consulta</p>
              <ul>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 26 26">
                    <path d="m6.5 13 4.1 4.1 8.9-9" />
                  </svg>
                  <span>Motivo, rotina e expectativas</span>
                  <small>Perguntas para aprofundar na consulta</small>
                </li>
              </ul>
            </aside>
          </div>
          <GuideCaptureAction
            buttonId="final-guide-trigger"
            dialogId="final-guide-dialog"
            buttonClassName="home-final-cta__button"
            buttonVariant="wine"
            label="Quero meu e-book"
          />
          <span className="home-final-cta__note">Guia gratuito · confirme seu e-mail para receber</span>
        </div>
        <div className="home-final-cta__hills" aria-hidden="true">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="#DDE3D6" d="M0,170 C180,110 330,205 520,165 C720,122 860,60 1080,118 C1240,160 1340,138 1440,108 L1440,320 L0,320Z" />
            <path fill="#B8C5A8" d="M0,222 C160,186 300,246 480,220 C700,190 820,148 1010,186 C1200,224 1320,202 1440,178 L1440,320 L0,320Z" />
            <path fill="#82845A" d="M0,262 C200,232 380,280 600,256 C820,232 980,214 1180,244 C1300,262 1380,252 1440,240 L1440,320 L0,320Z" />
            <path fill="#641D24" d="M0,300 C220,276 420,312 660,292 C900,272 1080,268 1260,288 C1350,298 1400,296 1440,290 L1440,320 L0,320Z" />
            <g opacity=".9">
              <circle cx="120" cy="236" r="3.5" fill="#fff" />
              <circle cx="260" cy="262" r="2.6" fill="#F2C14E" />
              <circle cx="410" cy="250" r="3" fill="#fff" />
              <circle cx="560" cy="276" r="2.4" fill="#641D24" />
              <circle cx="700" cy="238" r="3.2" fill="#fff" />
              <circle cx="850" cy="254" r="2.6" fill="#F2C14E" />
              <circle cx="990" cy="226" r="3" fill="#fff" />
              <circle cx="1130" cy="262" r="2.6" fill="#641D24" />
              <circle cx="1290" cy="270" r="3.2" fill="#fff" />
              <circle cx="1380" cy="262" r="2.4" fill="#F2C14E" />
            </g>
          </svg>
        </div>
      </section>

    </main>
  );
}
