import { getContentCategory } from "@/data/content-taxonomy";
import Image from "next/image";
import Link from "next/link";
import type { HomeBook } from "@/types/home-book";
import { GuideCaptureAction } from "@/components/guide-capture-action";
import { EbookPurchaseCta } from "@/components/ebook-purchase-cta";

export function BookCard({
  book,
  headingLevel = "h3",
  purchaseMode = false,
}: {
  book: HomeBook;
  headingLevel?: "h2" | "h3";
  purchaseMode?: boolean;
}) {
  const href = `/ebooks/${book.slug}`;
  const Heading = headingLevel;
  return (
    <article className="card book-card">
      <Link className="book-card__cover" href={href} aria-label={`Ver e-book: ${book.title}`}>
        <Image src={book.cover} alt={book.coverAlt} sizes="(max-width: 499px) 100vw, (max-width: 980px) 50vw, 33vw" />
      </Link>
      <div className="card__body">
        <span className="card__eyebrow">{getContentCategory(book.category).name}</span>
        <Heading className="card__title"><Link href={href}>{book.title}</Link></Heading>
        <p className="card__desc">{book.description}</p>
        <div className="card__action">
          {purchaseMode ? (
            book.isFree ? (
              <GuideCaptureAction
                buttonId={`download-guide-${book.slug}`}
                dialogId={`download-guide-dialog-${book.slug}`}
                buttonClassName="ebook-download-cta"
                buttonVariant="wine"
                label="BAIXAR E-BOOK"
              />
            ) : (
              <EbookPurchaseCta book={book} />
            )
          ) : (
            <Link href={href} className="btn btn--primary">
              Ver e-book
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
