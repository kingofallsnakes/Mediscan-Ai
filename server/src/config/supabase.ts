import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Admin client with service role key — bypasses RLS
export const supabaseAdmin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Create a user-scoped client from their JWT
export function createUserClient(accessToken: string) {
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
