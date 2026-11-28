/**
 * Public Supabase connection values, read from either the Vite names or the names
 * already used on Vercel. The URL and publishable key are safe for the browser;
 * row level security protects the data. A secret or service-role key is never read here.
 */
export function publicSupabaseConfig() {
  const url =
    import.meta.env.VITE_SUPABASE_URL ||
    import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
    (typeof process === "undefined" ? undefined : process.env["SUPABASE_URL"]) ||
    (typeof process === "undefined" ? undefined : process.env["NEXT_PUBLIC_SUPABASE_URL"]) ||
    "";
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.SUPABASE_PUBLISHABLE_KEY ||
    (typeof process === "undefined" ? undefined : process.env["SUPABASE_PUBLISHABLE_KEY"]) ||
    "";

  return { url, key };
}
