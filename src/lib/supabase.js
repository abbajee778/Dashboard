import { createClient } from '@supabase/supabase-js';

// These should be set in a .env.local file for local development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

// Only create a real client if the URL is not the placeholder
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const hasValidSupabaseEnv = 
  supabaseUrl !== 'https://placeholder.supabase.co' && 
  import.meta.env.VITE_SUPABASE_URL !== undefined;
