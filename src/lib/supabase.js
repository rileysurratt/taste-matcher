
import { createClient } from "@supabase/supabase-js";

// One shared Supabase client for the whole app.
// The publishable key is safe in the browser - RLS policies decide what it can do.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
);