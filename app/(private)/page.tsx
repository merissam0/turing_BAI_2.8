import BackupSection from "@/components/BackupSection";
import Library from "@/components/Library";
import Masthead from "@/components/Masthead";
import { getSummary, listBooks } from "@/lib/books";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const [items, summary] = await Promise.all([listBooks(query), getSummary()]);
  return (
    <section>
      <Masthead summary={summary} />
      <Library items={items} query={query} summary={summary} />
      <BackupSection count={summary.total} />
    </section>
  );
}
