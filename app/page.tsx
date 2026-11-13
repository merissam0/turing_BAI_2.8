import BackupSection from "@/components/BackupSection";
import Library from "@/components/Library";
import Masthead from "@/components/Masthead";

export default function Home() {
  return (
    <section>
      <Masthead />
      <Library />
      <BackupSection />
    </section>
  );
}
