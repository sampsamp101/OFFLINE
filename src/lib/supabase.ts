import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key){
    throw new Error("Unable to fetch supabase credentials!");
}

// Create a single supabase client for interacting with your database
export const supabase = createClient(url, key, {
    auth: {flowType:'pkce'}
});

