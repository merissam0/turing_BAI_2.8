import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-3 font-serif text-lg italic text-muted">Your reading list is private to your account.</p>
      <LoginForm />
    </section>
  );
}
