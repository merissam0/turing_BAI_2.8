"use client";

import { useActionState } from "react";
import Link from "next/link";
import Field, { inputClass } from "./Field";
import PasswordInput from "./PasswordInput";
import { signUp, type SignUpState } from "@/app/sign-up/actions";

export default function SignUpForm() {
  const [state, action, pending] = useActionState<SignUpState, FormData>(signUp, {});

  if (state.sentTo) {
    return (
      <div className="mt-8 space-y-4" role="status">
        <p className="font-serif text-2xl font-semibold">Check your inbox</p>
        <p className="text-muted">
          We sent a confirmation link to <strong className="text-foreground">{state.sentTo}</strong>. Open it to finish
          creating your account; it will bring you straight back here, signed in.
        </p>
        <p className="text-sm text-muted">
          Nothing arrived after a few minutes? Check your spam folder, or{" "}
          <Link href="/sign-up" className="text-accent underline underline-offset-4">try again</Link>.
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
        <Field label="Password" hint="At least 8 characters">
          <PasswordInput name="password" autoComplete="new-password" minLength={8} required />
        </Field>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={pending}
            className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {pending ? "Creating account…" : "Create account"}
          </button>
          {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
        </div>
      </form>
      <p className="text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-accent underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  );
}
