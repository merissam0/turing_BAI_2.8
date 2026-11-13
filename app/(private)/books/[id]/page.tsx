import type { Metadata } from "next";
import BookDetail from "@/components/BookDetail";
import NotFoundMessage from "@/components/NotFoundMessage";
import { getBook } from "@/lib/books";

export async function generateMetadata({ params }: PageProps<"/books/[id]">): Promise<Metadata> {
  const { id } = await params;
  const book = await getBook(id);
  return { title: book?.title ?? "Book" };
}

// The book is read on the server; Row Level Security makes another user's book look missing.
export default async function ItemPage({ params }: PageProps<"/books/[id]">) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) return <NotFoundMessage what="book" />;
  return <BookDetail key={book.id} item={book} />;
}
