"use client";

import { useActionState } from "react";
import Field, { inputClass } from "./Field";
import { signIn, type SignInState } from "@/app/login/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field label="Password">
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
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
  );
}
