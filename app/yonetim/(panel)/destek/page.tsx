import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Err, fmt, nameMap } from '../lib';
import { setRequestStatus } from '../actions';

const KIND: Record<string, string> = { support: 'Destek', deletion: 'Hesap silme', kvkk: 'KVKK' };

export default async function Page({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const [{ data: tickets }, { data: web }] = await Promise.all([
    supabase.from('support_tickets').select('id, user_id, subject, topic, status, created_at').neq('status', 'closed').order('created_at', { ascending: false }).limit(50),
    supabase.from('web_requests').select('*').neq('status', 'closed').order('created_at', { ascending: false }).limit(50),
  ]);
  const names = await nameMap((tickets ?? []).map((t) => t.user_id));
  return (
    <>
      <h1>Destek</h1>
      <p className="muted">Hedef: 48 saat içinde ilk yanıt. KVKK başvurularında yasal süre 30 gündür.</p>
      <Err msg={err} />
      <h3 style={{ margin: '18px 0 8px' }}>Uygulamadan gelenler</h3>
      <table>
        <thead><tr><th>Konu</th><th>Kullanıcı</th><th>Durum</th><th>Tarih</th></tr></thead>
        <tbody>{(tickets ?? []).map((t) => (
          <tr key={t.id}><td><Link href={`/yonetim/destek/${t.id}`}>{t.subject}</Link> <span className="muted">· {t.topic}</span></td><td>{names.get(t.user_id) ?? '—'}</td>
            <td><span className={`chip ${t.status === 'open' ? 'amb' : 'teal'}`}>{t.status === 'open' ? 'Açık' : 'Yanıtlandı'}</span></td><td>{fmt(t.created_at)}</td></tr>))}
        </tbody>
      </table>
      <h3 style={{ margin: '24px 0 8px' }}>Web formundan gelenler</h3>
      <table>
        <thead><tr><th>Tür</th><th>E-posta / telefon</th><th>Mesaj</th><th>Tarih</th><th></th></tr></thead>
        <tbody>{(web ?? []).map((w) => (
          <tr key={w.id}><td><span className="chip amb">{KIND[w.kind]}</span></td><td>{w.email}<br /><span className="muted">{w.phone ?? ''}</span></td><td>{w.subject && <b>{w.subject}<br /></b>}{w.message}</td><td>{fmt(w.created_at)}</td>
            <td><form action={setRequestStatus}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="status" value="closed" /><button className="btn sm">Kapat</button></form></td></tr>))}
        </tbody>
      </table>
      {!tickets?.length && !web?.length && <p className="muted">Açık talep yok.</p>}
    </>
  );
}
