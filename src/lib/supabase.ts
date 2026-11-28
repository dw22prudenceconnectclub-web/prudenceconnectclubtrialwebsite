import { supabase as cloudClient } from "@/integrations/supabase/client";
import { publicSupabaseConfig } from "@/lib/supabase-env";

// The URL and publishable key are meant to be public: the database's row level security rules,
// not secrecy of these values, protect the data. Never put a service-role key in this project.
const { url, key } = publicSupabaseConfig();

export const supabase = url && key ? cloudClient : null;
export const backendConfigured = supabase !== null;
