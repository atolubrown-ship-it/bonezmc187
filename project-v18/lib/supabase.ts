import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// The session is kept in the browser, so returning visitors stay signed in.
export const supabase = url && key ? createClient(url, key) : null;
