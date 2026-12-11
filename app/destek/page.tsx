import type { Metadata } from 'next';
import SiteShell from '@/components/SiteShell';
import RequestForm from '@/components/RequestForm';

export const metadata: Metadata = { title: 'Destek' };

export default function Page() {
  return (
    <SiteShell>
      <article className="prose">
        <h1>Destek</h1>
        <p className="muted">Sorunun, önerin ya da KVKK başvurun için yaz. Uygulamadan da Ayarlar &gt; Destek ve şikayet bölümünden ulaşabilirsin. Yanıtı e-postana göndeririz, ilk yanıt hedefimiz 48 saattir.</p>
        <RequestForm kind="support" button="Gönder" />
      </article>
    </SiteShell>
  );
}
