import { createClient } from '@/lib/supabase/server';

export default async function Page() {
  const supabase = await createClient();
  const { data: s, error } = await supabase.rpc('admin_stats');
  if (error || !s) return <div className="notice err">İstatistikler alınamadı: {error?.message}</div>;
  const k = (l: string, v: number, hint?: string) => <div className="kpi"><span>{l}</span><b>{v}</b>{hint && <span>{hint}</span>}</div>;
  return (
    <>
      <h1>Panel</h1>
      <p className="muted">Veriler toplulaştırılmıştır; kişi bazlı konum bu panelde yoktur.</p>
      <div className="kpis">
        {k('Şu an piyasada', s.live_now)}{k('Günlük aktif', s.active_24h)}{k('Toplam kullanıcı', s.users, `${s.new_7d} yeni (7 gün)`)}{k('Aktif abone', s.subscribers)}
        {k('Açık şikayet', s.open_reports)}{k('Hile işareti', s.open_flags)}{k('Açık destek', s.open_tickets)}
      </div>
      <table style={{ maxWidth: 420 }}>
        <thead><tr><th>İl</th><th>Kullanıcı</th></tr></thead>
        <tbody>{(s.by_province as { province: string; users: number }[]).map((p) => <tr key={p.province}><td>{p.province}</td><td>{p.users}</td></tr>)}</tbody>
      </table>
    </>
  );
}
