import { createClient } from '@/lib/supabase/server';
import { Err, fmt } from '../lib';
import { createLegal, setPublished } from '../actions';

const KINDS: Record<string, string> = { privacy: 'Gizlilik politikası', kvkk: 'KVKK aydınlatma metni', terms: 'Kullanım koşulları' };

export default async function Page({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const [{ data: docs }, { count: total }, { data: cons }] = await Promise.all([
    supabase.from('legal_documents').select('id, kind, version, is_major, published, effective_at').order('effective_at', { ascending: false }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('consents').select('document_id'),
  ]);
  const count = new Map<string, number>();
  (cons ?? []).forEach((c) => count.set(c.document_id, (count.get(c.document_id) ?? 0) + 1));
  return (
    <>
      <h1>Yasal metinler</h1>
      <p className="muted">Önemli sürümde kullanıcı, uygulamayı bir sonraki açışında özeti görür ve kabul etmeden devam edemez. Eski sürümler arşivde kalır.</p>
      <Err msg={err} />
      <div className="two">
        <table>
          <thead><tr><th>Belge</th><th>Sürüm</th><th>Durum</th><th>Kabul</th><th></th></tr></thead>
          <tbody>{(docs ?? []).map((d) => (
            <tr key={d.id}>
              <td>{KINDS[d.kind]}</td><td>{d.version} {d.is_major && <span className="chip red">Önemli</span>}</td>
              <td>{d.published ? <span className="chip teal">Yayında · {fmt(d.effective_at)}</span> : <span className="chip amb">Taslak</span>}</td>
              <td>{count.get(d.id) ?? 0} / {total ?? 0}</td>
              <td><form action={setPublished}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="published" value={String(!d.published)} /><button className="btn sm">{d.published ? 'Yayından al' : 'Yayınla'}</button></form></td>
            </tr>))}
          </tbody>
        </table>
        <form action={createLegal} className="card">
          <h3>Yeni sürüm</h3>
          <label>Belge</label><select name="kind">{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label>Sürüm</label><input name="version" placeholder="v1.0" required />
          <label>Ne değişti? (kullanıcıya gösterilen kısa özet)</label><input name="summary" />
          <label>Yürürlük tarihi</label><input name="effective_at" type="datetime-local" required />
          <label>Metin (## başlık, - liste, boş satırla paragraf)</label><textarea name="body_md" required style={{ minHeight: 200 }} />
          <label className="row" style={{ gap: 8 }}><input type="checkbox" name="is_major" defaultChecked style={{ width: 'auto' }} /> Önemli değişiklik (yeniden onay gerekir)</label>
          <label className="row" style={{ gap: 8 }}><input type="checkbox" name="published" style={{ width: 'auto' }} /> Hemen yayınla (hukuki danışman onayından sonra)</label>
          <p><button className="btn primary">Kaydet</button></p>
        </form>
      </div>
    </>
  );
}
