import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

const missingSettings = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseKey && 'VITE_SUPABASE_PUBLISHABLE_KEY',
  supabaseUrl && !isValidUrl(supabaseUrl) && 'VITE_SUPABASE_URL (virheellinen URL)',
].filter(Boolean);

export const supabaseConfigError = missingSettings.length
  ? `Supabase-kirjautuminen ei ole käytettävissä. Tarkista Netlifyn build-ympäristömuuttujat: ${missingSettings.join(', ')}.`
  : null;

export const supabase = supabaseConfigError
  ? null
  : createClient(supabaseUrl, supabaseKey);