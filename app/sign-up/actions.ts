"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SignUpState = { error?: string; sentTo?: string };

const MIN_PASSWORD = 8;

// Creates the account with Supabase Auth. With "Confirm email" on, Supabase emails a link that
// returns to /auth/callback, which turns the one-time code into a session.
export async function signUp(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Please enter an email and a password." };
  if (password.length < MIN_PASSWORD) return { error: `Your password needs at least ${MIN_PASSWORD} characters.` };

  const h = await headers();
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) {
    if (error.code === "weak_password") return { error: "That password is too weak. Try a longer or less common one." };
    if (error.code === "over_email_send_rate_limit") {
      return { error: "Too many emails were sent just now. Please wait a few minutes and try again." };
    }
    if (error.code === "user_already_exists") return { error: "An account with that email already exists. Try signing in." };
    return { error: `Couldn't create the account: ${error.message}` };
  }
  // For an address that is already registered Supabase answers without an error but with no identities.
  if (data.user && data.user.identities?.length === 0) {
    return { error: "An account with that email already exists. Try signing in." };
  }
  // "Confirm email" off: Supabase signs the new user in straight away.
  if (data.session) redirect("/");
  return { sentTo: email };
}
