import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Only the explicitly published contact projection reaches this public function.
export const publicContactsFn = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["SUPABASE_ANON_KEY"];
  if (!url || !key) throw new Error("Contacts are unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.rpc("public_contacts");
  if (error) throw new Error("Contacts are unavailable.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return Promise.all((data ?? []).map(async ({ photo_path, ...person }) => {
    let photo_url = "";
    if (photo_path && photo_path.startsWith(`${person.id}/photo-`)) {
      const signed = await supabaseAdmin.storage.from("member-docs").createSignedUrl(photo_path, 300);
      photo_url = signed.data?.signedUrl ?? "";
    }
    return { ...person, photo_url };
  }));
});