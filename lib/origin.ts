import { headers } from "next/headers";

// The address the visitor is using (e.g. http://localhost:3000), for links that Supabase puts in emails
// or redirects back to.
export async function getOrigin(): Promise<string> {
  const h = await headers();
  return h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}
