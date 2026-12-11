import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Err, fmt } from '../../lib';
import { setUserStatus } from '../../actions';
import Reveal from '../Reveal';

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  const { id } = await params; const { err } = await searchParams;
  const supabase = await createClient();
  const { data: p } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (!p) notFound();
  const [{ data: ent }, { data: sessions }, { data: reports }] = await Promise.all([
    supabase.from('entitlements').select('plan, expires_at').eq('user_id', id).maybeSingle(),
    supabase.from('sessions').select('started_at, km, province, end_reason').eq('user_id', id).order('started_at', { ascending: false }).limit(8),
    supabase.from('reports').select('id, reason, status, created_at').eq('target', id).order('created_at', { ascending: false }).limit(8),
  ]);
  const mask = (s: string) => s.slice(0, 1) + '•••';
  return (
    <>
      <h1>{p.nickname}</h1>
      <p className="muted">ID {id.slice(0, 8)}… · {p.province} · kayıt {fmt(p.created_at)}</p>
      <Err msg={err} />
      <div className="two">
        <div className="card">
          <table style={{ border: 0 }}><tbody>
            <tr><td className="muted">Gerçek ad</td><td><Reveal userId={id} field="real_name" masked={mask(p.real_name)} /></td></tr>
            <tr><td className="muted">Telefon</td><td><Reveal userId={id} field="phone" masked="+90 5•• ••• •• ••" /></td></tr>
            <tr><td className="muted">Plaka</td><td><Reveal userId={id} field="plate" masked={`${p.plate.slice(0, 2)} •••`} /></td></tr>
            <tr><td className="muted">Plan</td><td>{ent?.plan === 'sub' ? `Abone${ent.expires_at ? ` · ${fmt(ent.expires_at)}'e kadar` : ''}` : 'Ücretsiz'}</td></tr>
            <tr><td className="muted">Durum</td><td>{p.status}{p.suspended_until ? ` · ${fmt(p.suspended_until)}'e kadar` : ''}{p.suspended_reason ? ` · ${p.suspended_reason}` : ''}</td></tr>
          </tbody></table>
          <p className="muted">Konum ve sohbet içeriği burada görünmez. Gösterilen her alan denetim kaydına yazılır.</p>
          <h3 style={{ margin: '16px 0 8px' }}>Son oturumlar</h3>
          <table><tbody>{(sessions ?? []).map((s, i) => <tr key={i}><td>{fmt(s.started_at)}</td><td>{s.province}</td><td>{Number(s.km).toFixed(1)} km</td><td className="muted">{s.end_reason ?? 'sürüyor'}</td></tr>)}</tbody></table>
        </div>
        <div className="card">
          <h3>Hesap durumu</h3>
          <form action={setUserStatus}>
            <input type="hidden" name="id" value={id} />
            <label htmlFor="status">Yeni durum</label>
            <select id="status" name="status" defaultValue="suspended"><option value="active">Aktif (kaldır)</option><option value="suspended">Askıya al</option><option value="banned">Kalıcı kapat (yalnızca sahip)</option></select>
            <label htmlFor="days">Askı süresi (gün)</label><input id="days" name="days" type="number" min={1} defaultValue={7} />
            <label htmlFor="note">Gerekçe (zorunlu, denetim kaydına yazılır)</label><textarea id="note" name="note" required />
            <p style={{ marginTop: 14 }}><button className="btn danger">Uygula</button></p>
          </form>
          <h3 style={{ margin: '16px 0 8px' }}>Aldığı şikayetler</h3>
          {(reports ?? []).length ? <table><tbody>{reports!.map((r) => <tr key={r.id}><td>{r.reason}</td><td>{r.status}</td><td>{fmt(r.created_at)}</td></tr>)}</tbody></table> : <p className="muted">Yok.</p>}
        </div>
      </div>
    </>
  );
}
