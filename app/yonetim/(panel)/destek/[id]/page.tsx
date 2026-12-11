import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Err, fmt } from '../../lib';
import { replyTicket } from '../../actions';

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ err?: string }> }) {
  const { id } = await params; const { err } = await searchParams;
  const supabase = await createClient();
  const { data: t } = await supabase.from('support_tickets').select('*').eq('id', id).maybeSingle();
  if (!t) notFound();
  const { data: msgs } = await supabase.from('support_messages').select('*').eq('ticket_id', id).order('created_at');
  return (
    <>
      <h1>{t.subject}</h1>
      <p className="muted">{t.topic} · {fmt(t.created_at)} · {t.device ?? 'cihaz bilinmiyor'} {t.app_version ?? ''}</p>
      <Err msg={err} />
      <div className="card" style={{ maxWidth: 720 }}>
        {(msgs ?? []).map((m) => (
          <div key={m.id} style={{ margin: '10px 0', padding: '10px 14px', borderRadius: 12, background: m.from_staff ? 'var(--accent)' : 'var(--card2)', color: m.from_staff ? '#1A1205' : 'inherit' }}>
            <div style={{ fontSize: 11, opacity: .7 }}>{m.from_staff ? 'Destek' : 'Kullanıcı'} · {fmt(m.created_at)}</div>{m.body}
          </div>))}
        <form action={replyTicket}>
          <input type="hidden" name="id" value={id} />
          <label htmlFor="body">Yanıt</label><textarea id="body" name="body" required />
          <div className="row" style={{ marginTop: 12 }}><button className="btn primary">Gönder</button><label className="row" style={{ margin: 0, gap: 6 }}><input type="checkbox" name="close" value="1" style={{ width: 'auto' }} /> Gönderince kapat</label></div>
        </form>
      </div>
    </>
  );
}
