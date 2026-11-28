import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

// Only public prefixes are read here. SUPABASE_SECRET_KEY and the Postgres
// connection variables are never included in a client-side define.
const publicEnvPrefixes = ["VITE_", "NEXT_PUBLIC_", "SUPABASE_PUBLISHABLE_"];

// The deployment adapter keeps preview and hosted output compatible; application
// code remains standard TanStack Start and can still be deployed independently.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), publicEnvPrefixes);

  return {
    define: {
      // Existing Vercel variable names work without asking you to add VITE_ duplicates.
      "import.meta.env.NEXT_PUBLIC_SUPABASE_URL": JSON.stringify(
        env["NEXT_PUBLIC_SUPABASE_URL"] ?? "",
      ),
      "import.meta.env.SUPABASE_PUBLISHABLE_KEY": JSON.stringify(
        env["SUPABASE_PUBLISHABLE_KEY"] ?? "",
      ),
    },
  };
});
