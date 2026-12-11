import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { fmt } from '../lib';

const STATUS: Record<string, [string, string]> = { active: ['Aktif', ''], suspended: ['Askıda', 'red'], banned: ['Kapalı', 'red'] };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('profiles').select('id, nickname, province, status, created_at').order('created_at', { ascending: false }).limit(100);
  if (q) query = query.ilike('nickname', `%${q.replace(/[%_]/g, '')}%`);
  const { data } = await query;
  return (
    <>
      <h1>Kullanıcılar</h1>
      <form className="row" style={{ margin: '12px 0 16px' }}><input name="q" defaultValue={q} placeholder="Takma ad ara" style={{ maxWidth: 280 }} /><button className="btn">Ara</button></form>
      <table>
        <thead><tr><th>Takma ad</th><th>Durum</th><th>İl</th><th>Kayıt</th></tr></thead>
        <tbody>{(data ?? []).map((u) => (
          <tr key={u.id}>
            <td><Link href={`/yonetim/kullanicilar/${u.id}`}>{u.nickname}</Link></td>
            <td><span className={`chip ${STATUS[u.status]?.[1]}`}>{STATUS[u.status]?.[0] ?? u.status}</span></td>
            <td>{u.province}</td><td>{fmt(u.created_at)}</td>
          </tr>))}
        </tbody>
      </table>
      {!data?.length && <p className="muted">Kullanıcı bulunamadı.</p>}
    </>
  );
}
