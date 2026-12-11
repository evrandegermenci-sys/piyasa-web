'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
/** RPC'yi yöneticinin kendi oturumuyla çağırır; yetkiyi ve denetim kaydını veritabanı uygular. */
async function done(path: string, error: { message: string } | null) {
  if (error) redirect(`${path}?err=${encodeURIComponent(error.message)}`);
  revalidatePath(path); redirect(path);
}

export async function decideReport(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_decide_report', { p_id: Number(s(f, 'id')), p_status: s(f, 'status'), p_note: s(f, 'note'), p_suspend_days: Number(s(f, 'days') || 7) });
  await done('/yonetim/sikayetler', error);
}
export async function decideFlag(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_decide_flag', { p_id: Number(s(f, 'id')), p_status: s(f, 'status'), p_note: s(f, 'note') });
  await done('/yonetim/hile', error);
}
export async function revokeBadge(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc('admin_revoke_badge', { p_id: Number(s(f, 'id')), p_note: s(f, 'note') });
  await done('/yonetim/siralama', error);
}
export async function setUserStatus(f: FormData) {
  const supabase = await createClient();
  const id = s(f, 'id');
  const { error } = await supabase.rpc('admin_set_user_status', { p_user: id, p_status: s(f, 'status'), p_days: Number(s(f, 'days') || 7), p_reason: s(f, 'note') });
  await done(`/yonetim/kullanicilar/${id}`, error);
}
export async function reveal(userId: string, field: 'phone' | 'real_name' | 'plate'): Promise<{ value?: string; error?: string }> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('admin_reveal', { p_user: userId, p_field: field });
  return error ? { error: error.message } : { value: data as string };
}
export async function createLegal(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('legal_documents').insert({
    kind: s(f, 'kind'), version: s(f, 'version'), summary: s(f, 'summary'), body_md: s(f, 'body_md'),
    is_major: f.get('is_major') === 'on', published: f.get('published') === 'on', effective_at: new Date(s(f, 'effective_at')).toISOString(),
  });
  await done('/yonetim/yasal', error);
}
export async function setPublished(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('legal_documents').update({ published: s(f, 'published') === 'true' }).eq('id', s(f, 'id'));
  await done('/yonetim/yasal', error);
}
export async function setRequestStatus(f: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('web_requests').update({ status: s(f, 'status') }).eq('id', s(f, 'id'));
  await done('/yonetim/destek', error);
}
export async function replyTicket(f: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const id = s(f, 'id'); const path = `/yonetim/destek/${id}`;
  const body = s(f, 'body');
  if (!user || !body) return done(path, { message: 'Yanıt boş olamaz' });
  const { error } = await supabase.from('support_messages').insert({ ticket_id: id, author: user.id, from_staff: true, body });
  if (!error) await supabase.from('support_tickets').update({ status: s(f, 'close') === '1' ? 'closed' : 'answered' }).eq('id', id);
  await done(path, error);
}
