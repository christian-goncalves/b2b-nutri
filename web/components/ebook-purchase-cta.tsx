import type { HomeBook } from "@/types/home-book";

type EbookPurchaseCtaProps = {
  book: HomeBook;
  size?: "default" | "large";
};

export function EbookPurchaseCta({ book, size = "default" }: EbookPurchaseCtaProps) {
  if (book.isFree) return null;

  const className = `btn btn--wine ebook-purchase-cta${size === "large" ? " btn--lg" : ""}`;

  if (!book.hotmartUrl) {
    return (
      <button
        className={className}
        type="button"
        disabled
        aria-label={`Comprar ${book.title}: link de compra ainda não informado`}
      >
        COMPRAR E-BOOK
      </button>
    );
  }

  return (
    <a className={className} href={book.hotmartUrl} target="_blank" rel="noopener noreferrer">
      COMPRAR E-BOOK
    </a>
  );
}
