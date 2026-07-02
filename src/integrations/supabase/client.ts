import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

// Enhanced error logging for debugging
if (!SUPABASE_URL || !SUPABASE_KEY) {
  const missing = [];
  if (!SUPABASE_URL) missing.push("VITE_SUPABASE_URL");
  if (!SUPABASE_KEY) missing.push("VITE_SUPABASE_PUBLISHABLE_KEY");
  
  const errorMsg = [
    "Missing Supabase environment variables.",
    "Missing: " + missing.join(", "),
    "\nHow to fix:",
    "1. Copy .env.example → .env",
    "2. Fill in your Supabase credentials from https://supabase.com/dashboard",
    "3. Project URL: Settings → API → Project URL",
    "4. Anon/Publishable Key: Settings → API → Anon public",
    "\nFor Vercel deployment:",
    "1. Go to Vercel dashboard",
    "2. Select your project → Settings → Environment Variables",
    "3. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY",
    "4. Redeploy",
  ].join("\n");
  
  console.error(errorMsg);
  throw new Error(errorMsg);
}

/**
 * Typed Supabase client — import and use everywhere:
 *   import { supabase } from "@/integrations/supabase/client";
 */
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: typeof window !== "undefined" ? localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

