import { createClient } from '@supabase/supabase-js';

// Trim whitespace — a leading/trailing space in the .env value will silently
// cause the client to be null or requests to fail with 401.
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

// A real JWT anon key always starts with 'ey'. Catch typos / placeholder values.
const isValidKey = supabaseAnonKey.startsWith('ey') && supabaseAnonKey.length > 50;
const isValidUrl = supabaseUrl.startsWith('https://');

if (!isValidUrl || !isValidKey) {
  console.warn(
    '[Supabase] Missing or invalid env vars — database features will be disabled.\n' +
    '  VITE_SUPABASE_URL should start with "https://"\n' +
    '  VITE_SUPABASE_ANON_KEY should be a JWT starting with "ey"\n' +
    '  Check your .env file for leading/trailing whitespace.'
  );
}

export const supabase = isValidUrl && isValidKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
