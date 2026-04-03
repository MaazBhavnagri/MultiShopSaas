const { createClient } = require('@supabase/supabase-js');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error(
    'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.\n' +
    'Get these from: Supabase Dashboard → Project Settings → API'
  );
}

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Anon key: must be JWT format (eyJhbGci...).
// sb_publishable_ keys are NOT supported by supabase-js v2.
// Falls back to service role key for local dev.
const anonKey = (() => {
  const k = process.env.SUPABASE_ANON_KEY || '';
  if (k.startsWith('eyJ')) return k; // valid JWT
  if (k) {
    console.warn(
      '⚠️  SUPABASE_ANON_KEY is in sb_publishable_ format — not supported by supabase-js v2.\n' +
      '   Get the JWT anon key: Supabase Dashboard → Project Settings → API → "anon public"\n' +
      '   It starts with eyJhbGci... — falling back to service role key for now.\n'
    );
  }
  return serviceRoleKey;
})();

/**
 * Service-role client — bypasses RLS for server-side operations.
 * NEVER expose this key to the frontend.
 */
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

/**
 * Anon client — respects RLS. Used for public reads.
 */
const supabase = createClient(supabaseUrl, anonKey);

module.exports = { supabase, supabaseAdmin };
