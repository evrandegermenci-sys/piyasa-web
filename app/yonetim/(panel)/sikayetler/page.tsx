import { createClient } from '@/lib/supabase/server';
import { Err, fmt, nameMap } from '../lib';
import { decideReport } from '../actions';

export default async function Page({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const { err } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from('reports').select('*').eq('status', 'open').order('due_at', { ascending: true }).limit(50);
  const names = await nameMap((data ?? []).flatMap((r) => [r.reporter, r.target]));
  return (
    <>
      <h1>Şikayetler</h1>
      <p className="muted">24 saat içinde inceleme hedefi · {data?.length ?? 0} açık. Her karar gerekçeyle denetim kaydına yazılır.</p>
      <Err msg={err} />
      {(data ?? []).map((r) => {
        const left = Math.round((new Date(r.due_at).getTime() - Date.now()) / 3600_000);
        return (
          <div className="card" key={r.id} style={{ marginBottom: 14 }}>
            <div className="row"><b>#{r.id}</b><span className="chip red">{r.reason}</span><span className={`chip ${left < 4 ? 'red' : 'amb'}`}>{left > 0 ? `${left} sa kaldı` : 'süre doldu'}</span><span className="muted">{names.get(r.reporter) ?? '—'} → {names.get(r.target) ?? '—'} · {fmt(r.created_at)}</span></div>
            {r.note && <p>{r.note}</p>}
            {Array.isArray(r.evidence) && (
              <details><summary className="muted">Ekli sohbet ({r.evidence.length} mesaj)</summary>
                {r.evidence.map((m: { sender: string; body: string }, i: number) => <p key={i} className="muted"><b>{names.get(m.sender) ?? m.sender.slice(0, 6)}:</b> {m.body}</p>)}
              </details>
            )}
            <form action={decideReport} className="row" style={{ marginTop: 10, alignItems: 'end' }}>
              <input type="hidden" name="id" value={r.id} />
              <div><label>Karar</label><select name="status"><option value="dismissed">Reddet</option><option value="warned">Uyar</option><option value="content_removed">İçeriği kaldır</option><option value="suspended">Askıya al</option><option value="banned">Kalıcı kapat (sahip)</option></select></div>
              <div style={{ width: 90 }}><label>Gün</label><input name="days" type="number" min={1} defaultValue={7} /></div>
              <div style={{ flex: 1, minWidth: 220 }}><label>Gerekçe</label><input name="note" required /></div>
              <button className="btn primary">Kararı uygula</button>
            </form>
          </div>
        );
      })}
      {!data?.length && <p className="muted">Açık şikayet yok.</p>}
    </>
  );
}
