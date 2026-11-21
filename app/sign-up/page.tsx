import type { Metadata } from "next";
import SignUpForm from "@/components/SignUpForm";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Create an account</h1>
      <p className="mt-3 font-serif text-lg italic text-muted">Your reading list is private to your account.</p>
      <SignUpForm />
    </section>
  );
}
