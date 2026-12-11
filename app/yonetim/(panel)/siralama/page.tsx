import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Err, fmt, nameMap } from '../lib';
import { revokeBadge } from '../actions';

export default async function Page({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from('badges').select('*').is('revoked_at', null).order('week_start', { ascending: false }).limit(50);
  const names = await nameMap((data ?? []).map((b) => b.user_id));
  return (
    <>
      <h1>Sıralama ve rozetler</h1>
      <p className="muted">Hafta kapanışı her Pazartesi 00:00&apos;da (İstanbul) otomatik çalışır. Bir ilde en az 5 aktif kullanıcı (≥1 oturum ve ≥5 km) varsa haftanın birincisi rozet kazanır.</p>
      <Err msg={err} />
      <table>
        <thead><tr><th>İl</th><th>Hafta</th><th>Kazanan</th><th>Km</th><th>Geri al</th></tr></thead>
        <tbody>{(data ?? []).map((b) => (
          <tr key={b.id}>
            <td>{b.province}</td><td>{fmt(b.week_start).split(' ').slice(0, 2).join(' ')}</td>
            <td><Link href={`/yonetim/kullanicilar/${b.user_id}`}>{names.get(b.user_id) ?? b.user_id.slice(0, 8)}</Link></td><td>{Number(b.km).toFixed(1)}</td>
            <td><form action={revokeBadge} className="row"><input type="hidden" name="id" value={b.id} /><input name="note" placeholder="Gerekçe" required style={{ width: 170 }} /><button className="btn sm danger">Rozeti geri al</button></form></td>
          </tr>))}
        </tbody>
      </table>
      {!data?.length && <p className="muted">Henüz verilmiş rozet yok.</p>}
    </>
  );
}
