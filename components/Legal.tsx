import SiteShell from '@/components/SiteShell';
import { createClient } from '@/lib/supabase/server';

type Kind = 'privacy' | 'kvkk' | 'terms';
const TITLES: Record<Kind, string> = { privacy: 'Gizlilik Politikası', kvkk: 'KVKK Aydınlatma Metni', terms: 'Kullanım Koşulları' };
export const revalidate = 300;

/** Markdown'ın küçük bir alt kümesi: ## başlık, - liste, boş satırla paragraf. Ham HTML basılmaz. */
function Body({ md }: { md: string }) {
  return (
    <>
      {md.split(/\n{2,}/).map((block, i) => {
        const b = block.trim();
        if (b.startsWith('## ')) return <h2 key={i}>{b.slice(3)}</h2>;
        if (b.startsWith('# ')) return <h2 key={i}>{b.slice(2)}</h2>;
        if (b.split('\n').every((l) => l.trim().startsWith('- '))) return <ul key={i}>{b.split('\n').map((l, j) => <li key={j}>{l.trim().slice(2)}</li>)}</ul>;
        return <p key={i}>{b}</p>;
      })}
    </>
  );
}

export async function LegalPage({ kind }: { kind: Kind }) {
  const supabase = await createClient();
  const { data } = await supabase.from('legal_documents').select('version, effective_at, body_md, summary')
    .eq('kind', kind).eq('published', true).lte('effective_at', new Date().toISOString()).order('effective_at', { ascending: false }).limit(1).maybeSingle();
  return (
    <SiteShell>
      <article className="prose">
        <h1>{TITLES[kind]}</h1>
        {data ? (<>
          <p className="muted">Sürüm {data.version} · Yürürlük: {new Date(data.effective_at).toLocaleDateString('tr-TR')}</p>
          <Body md={data.body_md} />
        </>) : <p className="muted">Bu metin henüz yayınlanmadı.</p>}
      </article>
    </SiteShell>
  );
}
