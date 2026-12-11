import SiteShell from '@/components/SiteShell';

const features = [
  ['Haftalık il sıralaması', 'Oturumun başladığı ilin listesine yazılır. Haftanın birincisi rozet kazanır.'],
  ['Haritada piyasa', 'Kimlerin piyasada olduğunu gör, araca dokunup istek gönder.'],
  ['Gizlilik sende', 'Hayalet mod ücretsiz. Konum yalnızca piyasadayken paylaşılır, başladığın yerin çevresi gizli kalır.'],
];

export default function Home() {
  return (
    <SiteShell>
      <section className="hero">
        <h1>Şehrin piyasasına çık.</h1>
        <p>Her turda kilometreni yaz, ilinin haftalık sıralamasında yüksel, haritada diğer piyasacıları gör.</p>
        <p className="muted">Uygulama yakında App Store&apos;da.</p>
      </section>
      <div className="grid3">
        {features.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}
      </div>
    </SiteShell>
  );
}
