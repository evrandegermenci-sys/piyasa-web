import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '../giris/actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Yönetim', robots: { index: false, follow: false } };

const NAV = [['/yonetim', 'Panel'], ['/yonetim/kullanicilar', 'Kullanıcılar'], ['/yonetim/sikayetler', 'Şikayetler'], ['/yonetim/destek', 'Destek'],
  ['/yonetim/hile', 'Hile incelemesi'], ['/yonetim/siralama', 'Sıralama ve rozetler'], ['/yonetim/yasal', 'Yasal metinler'], ['/yonetim/denetim', 'Denetim kaydı']];
const ROLES: Record<string, string> = { owner: 'Sahip', moderator: 'Moderatör', support: 'Destek', readonly: 'Salt okunur' };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/yonetim/giris');
  const { data: admin } = await supabase.from('admin_users').select('role').eq('user_id', user.id).maybeSingle();
  if (!admin) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
        <div className="card" style={{ width: 420 }}>
          <h2>Yetkin yok</h2>
          <p className="muted">Bu hesap yönetim ekibinde tanımlı değil. Sahip rolündeki biri seni eklemeli.</p>
          <form action={signOut}><button className="btn">Çıkış yap</button></form>
        </div>
      </div>
    );
  }
  return (
    <div className="shell">
      <aside className="side">
        <div className="logo" style={{ marginBottom: 14 }}><i /> Piyasa Yönetim</div>
        {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        <div style={{ marginTop: 'auto' }} className="muted">
          {user.email}<br />Rol: {ROLES[admin.role] ?? admin.role}
          <form action={signOut} style={{ marginTop: 10 }}><button className="btn sm">Çıkış yap</button></form>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
