import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot your password?" };

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Forgot your password?</h1>
      <p className="mt-3 font-serif text-lg italic text-muted">
        Enter your email and we&rsquo;ll send you a link to choose a new one.
      </p>
      <ForgotPasswordForm />
    </section>
  );
}
