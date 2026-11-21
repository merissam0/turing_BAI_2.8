import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password" };

// Only reachable with a session (the emailed link signs the visitor in); the server checks again here.
async function Guarded() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <section className="mx-auto max-w-sm">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-3 font-serif text-lg italic text-muted">You&rsquo;ll stay signed in afterwards.</p>
      <Suspense fallback={null}>
        <Guarded />
      </Suspense>
    </section>
  );
}
