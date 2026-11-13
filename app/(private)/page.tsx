import BackupSection from "@/components/BackupSection";
import Library from "@/components/Library";
import Masthead from "@/components/Masthead";
import { listBooks } from "@/lib/books";

export default async function Home() {
  const items = await listBooks();
  return (
    <section>
      <Masthead items={items} />
      <Library items={items} />
      <BackupSection items={items} />
    </section>
  );
}
