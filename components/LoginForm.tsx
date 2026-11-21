"use client";

import { useActionState } from "react";
import Link from "next/link";
import Field, { inputClass } from "./Field";
import PasswordInput from "./PasswordInput";
import { signIn, signInWithGitHub, type SignInState } from "@/app/login/actions";

export default function LoginForm({ notice = null }: { notice?: string | null }) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  return (
    <div className="mt-8 space-y-6">
    <form action={action} className="space-y-5">
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password">
        <PasswordInput name="password" autoComplete="current-password" required />
      </Field>
      <p className="-mt-2 text-sm">
        <Link href="/forgot-password" className="text-accent underline underline-offset-4">Forgot your password?</Link>
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
        {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      </div>
    </form>
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-rule" />
      <span className="label-caps">or</span>
      <span className="h-px flex-1 bg-rule" />
    </div>
    <form action={signInWithGitHub}>
      <button
        type="submit"
        className="min-h-11 w-full rounded-sm border border-rule bg-white/60 px-5 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
      >
        Continue with GitHub
      </button>
      {notice && <p role="alert" className="mt-3 text-sm text-accent">{notice}</p>}
    </form>
    <p className="text-sm text-muted">
      New here?{" "}
      <Link href="/sign-up" className="text-accent underline underline-offset-4">Create an account</Link>
    </p>
    </div>
  );
}
