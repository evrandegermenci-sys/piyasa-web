import { createClient } from '@/lib/supabase/server';
import { fmt, nameMap } from '../lib';

export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from('audit_log').select('*').order('at', { ascending: false }).limit(200);
  const names = await nameMap((data ?? []).map((a) => a.actor));
  return (
    <>
      <h1>Denetim kaydı</h1>
      <p className="muted">Kayıtlar yalnızca eklenir; silinemez ve değiştirilemez. Hassas alanı göstermek de bir kayıttır.</p>
      <table>
        <thead><tr><th>Zaman</th><th>Yönetici</th><th>İşlem</th><th>Hedef</th><th>Ayrıntı</th></tr></thead>
        <tbody>{(data ?? []).map((a) => (
          <tr key={a.id}><td>{fmt(a.at)}</td><td>{names.get(a.actor) ?? (a.actor ? a.actor.slice(0, 8) : 'sistem')}</td><td>{a.action}</td><td>{a.target}</td><td className="muted">{a.meta?.note ?? ''}</td></tr>))}
        </tbody>
      </table>
    </>
  );
}
