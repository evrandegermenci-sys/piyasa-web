import type { Metadata } from 'next';
import SiteShell from '@/components/SiteShell';
import RequestForm from '@/components/RequestForm';

export const metadata: Metadata = { title: 'Hesap silme' };

export default function Page() {
  return (
    <SiteShell>
      <article className="prose">
        <h1>Hesabını sil</h1>
        <h2>Uygulamadan (en hızlısı)</h2>
        <p>Profil &gt; Ayarlar &gt; Hesabı sil yolunu izle. &quot;SİL&quot; yazarak onayla. Profilin, aracın ve plakan, km ve rozetlerin, eşleşmelerin ve sohbetlerin kalıcı olarak silinir.</p>
        <p>Aboneliğin varsa App Store&apos;dan ayrıca iptal etmen gerekir. Hesabı silmek aboneliği iptal etmez.</p>
        <h2>Uygulamaya erişemiyorsan</h2>
        <p>Aşağıdaki formu doldur. Kimliğini hesaba bağlı telefon numarasıyla doğrularız. Başvuruyu en geç 30 gün içinde sonuçlandırırız.</p>
        <RequestForm kind="deletion" askPhone askMessage={false} button="Silme talebi gönder" />
      </article>
    </SiteShell>
  );
}
