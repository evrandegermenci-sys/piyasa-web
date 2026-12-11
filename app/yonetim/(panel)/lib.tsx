import { createClient } from '@/lib/supabase/server';

/** Kullanıcı kimliklerinden takma ad sözlüğü (şikayet, denetim, destek listeleri için). */
export async function nameMap(ids: (string | null | undefined)[]) {
  const uniq = [...new Set(ids.filter(Boolean) as string[])];
  const map = new Map<string, string>();
  if (!uniq.length) return map;
  const supabase = await createClient();
  const { data } = await supabase.from('profiles').select('id, nickname').in('id', uniq);
  (data ?? []).forEach((p: { id: string; nickname: string }) => map.set(p.id, p.nickname));
  return map;
}
export const fmt = (t: string | null) => (t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
export const short = (id: string) => id.slice(0, 8);
export function Err({ msg }: { msg?: string }) { return msg ? <div className="notice err" role="alert">{msg}</div> : null; }
