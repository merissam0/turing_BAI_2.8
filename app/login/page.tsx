import { Suspense } from "react";
import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

const NOTICES: Record<string, string> = {
  github: "Couldn't sign in with GitHub. Please try again.",
  callback: "That sign-in or confirmation link didn't work or has expired. Please sign in, or sign up again.",
};

// searchParams is request-time data, so it is read inside <Suspense> to keep the heading prerendered.
async function Form({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  return <LoginForm notice={NOTICES[error as string] ?? null} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-3 font-serif text-lg italic text-muted">Your reading list is private to your account.</p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
