import 'server-only';
import { createClient } from '@supabase/supabase-js';

/** service-role: tüm kuralları aşar. YALNIZCA sunucuda ve yalnızca herkese açık formlar için. */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY tanımlı değil');
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
}
