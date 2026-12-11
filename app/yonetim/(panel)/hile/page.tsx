import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Err, fmt, nameMap } from '../lib';
import { decideFlag } from '../actions';

export default async function Page({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from('cheat_flags').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(50);
  const names = await nameMap((data ?? []).map((f) => f.user_id));
  return (
    <>
      <h1>Hile incelemesi</h1>
      <p className="muted">Sunucu kuralları (200 km/s üstü hız, ani sıçrama) işaretler, karar insana aittir. Açık işareti olan kullanıcı haftalık rozetten elenir.</p>
      <Err msg={err} />
      <table>
        <thead><tr><th>Kural</th><th>Kullanıcı</th><th>Bulgu</th><th>Zaman</th><th>Karar</th></tr></thead>
        <tbody>{(data ?? []).map((f) => (
          <tr key={f.id}>
            <td><span className="chip red">{f.rule === 'jump' ? 'Zıplama' : 'Hız'}</span></td>
            <td><Link href={`/yonetim/kullanicilar/${f.user_id}`}>{names.get(f.user_id) ?? f.user_id.slice(0, 8)}</Link></td>
            <td>{f.detail?.kmh} km/s · {f.detail?.meters} m · {f.detail?.seconds} sn</td><td>{fmt(f.created_at)}</td>
            <td>
              <form action={decideFlag} className="row"><input type="hidden" name="id" value={f.id} />
                <select name="status"><option value="ignored">Yoksay</option><option value="km_removed">Oturum km&apos;sini sil</option></select>
                <input name="note" placeholder="Gerekçe" required style={{ width: 160 }} /><button className="btn sm">Uygula</button></form>
            </td>
          </tr>))}
        </tbody>
      </table>
      {!data?.length && <p className="muted">İncelenecek işaret yok.</p>}
    </>
  );
}
