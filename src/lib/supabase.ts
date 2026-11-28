import { supabase as cloudClient } from "@/integrations/supabase/client";

// The URL and publishable key are meant to be public: the database's row level security rules,
// not secrecy of these values, protect the data. Never put a service-role key in this project.
const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

export const supabase =
  url && key
    ? cloudClient
    : null;
export const backendConfigured = supabase !== null;
