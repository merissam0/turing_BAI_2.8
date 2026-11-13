import { connection } from "next/server";
import { signOut } from "@/app/login/actions";
import { createClient } from "@/lib/supabase/server";

// Shows the signed-in email and a sign-out button; renders nothing for a signed-out visitor.
// Reads the session cookie, so the layout wraps it in <Suspense>.
export default async function SignOutButton() {
  await connection(); // the session check uses the current time, so wait for a real request
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return (
    <form action={signOut} className="flex items-center gap-3 text-sm">
      <span className="hidden text-muted sm:inline">{user.email}</span>
      <button type="submit" className="min-h-11 px-2 text-accent underline underline-offset-4">
        Sign out
      </button>
    </form>
  );
}
