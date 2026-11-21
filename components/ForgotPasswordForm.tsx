"use client";

import { useActionState } from "react";
import Link from "next/link";
import Field, { inputClass } from "./Field";
import { requestPasswordReset, type ForgotState } from "@/app/forgot-password/actions";

export default function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(requestPasswordReset, {});

  if (state.sentTo) {
    return (
      <div className="mt-8 space-y-4" role="status">
        <p className="font-serif text-2xl font-semibold">Check your inbox</p>
        <p className="text-muted">
          If an account exists for <strong className="text-foreground">{state.sentTo}</strong>, we sent a link to choose a
          new password. Open it in this browser.
        </p>
        <p className="text-sm text-muted">
          Nothing after a few minutes? Check your spam folder, or{" "}
          <Link href="/forgot-password" className="text-accent underline underline-offset-4">try again</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <form action={action} className="space-y-5">
        <Field label="Email">
          <input name="email" type="email" autoComplete="email" required className={inputClass} />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send reset link"}
          </button>
          {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
        </div>
      </form>
      <p className="text-sm text-muted">
        Remembered it?{" "}
        <Link href="/login" className="text-accent underline underline-offset-4">Back to sign in</Link>
      </p>
    </div>
  );
}
