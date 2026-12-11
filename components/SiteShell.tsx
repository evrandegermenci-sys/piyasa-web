import Link from 'next/link';

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap">
      <div className="topbar">
        <Link href="/" className="logo"><i /> Piyasa</Link>
        <Link href="/gizlilik" className="l">Gizlilik</Link>
        <Link href="/kosullar" className="l">Koşullar</Link>
        <Link href="/destek" className="l">Destek</Link>
        <Link href="/hesap-sil" className="l">Hesap silme</Link>
      </div>
      {children}
      <div className="foot">
        <span>18 yaş ve üzeri içindir. © Piyasa</span>
        <Link href="/kvkk">KVKK Aydınlatma Metni</Link>
        <Link href="/gizlilik">Gizlilik Politikası</Link>
        <Link href="/kosullar">Kullanım Koşulları</Link>
      </div>
    </div>
  );
}
