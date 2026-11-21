"use client";

import { useActionState } from "react";
import Field, { inputClass } from "./Field";
import { updatePassword, type ResetState } from "@/app/reset-password/actions";

export default function ResetPasswordForm() {
  const [state, action, pending] = useActionState<ResetState, FormData>(updatePassword, {});
  return (
    <form action={action} className="mt-8 space-y-5">
      <Field label="New password" hint="At least 8 characters">
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
      </Field>
      <Field label="Confirm new password">
        <input name="confirm" type="password" autoComplete="new-password" minLength={8} required className={inputClass} />
      </Field>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-sm bg-foreground px-5 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save new password"}
        </button>
        {state.error && <p role="alert" className="text-sm text-accent">{state.error}</p>}
      </div>
    </form>
  );
}
