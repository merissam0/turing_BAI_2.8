"use server";

import { getOrigin } from "@/lib/origin";
import { createClient } from "@/lib/supabase/server";

export type ForgotState = { error?: string; sentTo?: string };

// Asks Supabase Auth to email a reset link. The link returns to /auth/callback, which signs the
// visitor in with a short-lived recovery session and forwards them to /reset-password.
export async function requestPasswordReset(_prev: ForgotState, formData: FormData): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Please enter your email address." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getOrigin()}/auth/callback?next=/reset-password`,
  });
  if (error?.code === "over_email_send_rate_limit") {
    return { error: "Too many emails were sent just now. Please wait a few minutes and try again." };
  }
  if (error && error.status !== undefined && error.status >= 500) {
    return { error: "Couldn't send the email. Please try again." };
  }
  // The same answer whether or not the address has an account, so the form can't be used to find out who is registered.
  return { sentTo: email };
}
