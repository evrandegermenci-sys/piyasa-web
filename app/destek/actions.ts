'use server';
import { serviceClient } from '@/lib/supabase/admin';

export type FormState = { ok?: boolean; error?: string } | null;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map<string, number[]>(); // örnek sınırlayıcı; çok sunuculu ortamda Vercel Firewall kuralı da ekle

export async function submitRequest(kind: 'support' | 'deletion' | 'kvkk', _prev: FormState, form: FormData): Promise<FormState> {
  if (String(form.get('website') ?? '') !== '') return { ok: true }; // bot tuzağı
  const email = String(form.get('email') ?? '').trim();
  const phone = String(form.get('phone') ?? '').trim().slice(0, 30);
  const subject = String(form.get('subject') ?? '').trim().slice(0, 160);
  const message = String(form.get('message') ?? '').trim().slice(0, 4000);
  if (!EMAIL.test(email) || email.length > 200) return { error: 'Geçerli bir e-posta adresi yaz.' };
  if (kind !== 'deletion' && message.length < 10) return { error: 'Lütfen sorunu birkaç cümleyle anlat.' };
  const key = email.toLowerCase(); const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 3) return { error: 'Çok sık başvuru yaptın. Bir saat sonra tekrar dene.' };
  hits.set(key, [...recent, now]);
  const { error } = await serviceClient().from('web_requests').insert({ kind, email, phone: phone || null, subject, message });
  if (error) return { error: 'Başvurun kaydedilemedi. Biraz sonra tekrar dene.' };
  return { ok: true };
}
