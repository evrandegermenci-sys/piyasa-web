import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/** Kullanıcı oturumuyla çalışır; RLS ve yetki fonksiyonları geçerlidir. */
export async function createClient() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (all) => { try { all.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* Server Component: middleware yeniler */ } },
    },
  });
}
