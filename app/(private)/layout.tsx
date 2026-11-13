import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Everything here depends on the signed-in user, so the route is allowed to block rather than prerender.
export const instant = false;

// Server-side guard: nothing in the private area renders for a signed-out visitor.
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return children;
}
