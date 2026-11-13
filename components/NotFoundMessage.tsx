import Link from "next/link";

export default function NotFoundMessage({ what = "page" }: { what?: string }) {
  return (
    <section>
      <h1 className="font-serif text-4xl font-semibold tracking-tight">
        We couldn&rsquo;t find that {what}
      </h1>
      <p className="mt-4 text-muted">
        It may have been deleted, or the address may be mistyped.
      </p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center text-accent underline underline-offset-4">
        Back to your books
      </Link>
    </section>
  );
}
