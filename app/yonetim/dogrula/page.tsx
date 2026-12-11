'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserSupabase } from '@/lib/supabase/client';

export default function Page() {
  // İstemci derleme sırasında değil, yalnızca tarayıcıda oluşturulur (ortam değişkeni yoksa derleme kırılmasın)
  const sb = () => createBrowserSupabase();
  const router = useRouter();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await sb().auth.getUser();
      if (!user) { router.replace('/yonetim/giris'); return; }
      const { data } = await sb().auth.mfa.listFactors();
      const verified = data?.totp?.find((f) => f.status === 'verified');
      if (verified) { setFactorId(verified.id); return; }
      for (const f of data?.all ?? []) if (f.status === 'unverified') await sb().auth.mfa.unenroll({ factorId: f.id });
      const { data: en, error } = await sb().auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Piyasa Yönetim' });
      if (error || !en) { setErr('Kurulum başlatılamadı.'); return; }
      setFactorId(en.id); setQr(en.totp.qr_code); setSecret(en.totp.secret);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function verify(e: React.FormEvent) {
    e.preventDefault(); if (!factorId) return;
    setBusy(true); setErr(null);
    const { data: ch, error: e1 } = await sb().auth.mfa.challenge({ factorId });
    if (e1 || !ch) { setErr('Doğrulama başlatılamadı.'); setBusy(false); return; }
    const { error: e2 } = await sb().auth.mfa.verify({ factorId, challengeId: ch.id, code: code.trim() });
    if (e2) { setErr('Kod hatalı ya da süresi dolmuş.'); setBusy(false); return; }
    router.replace('/yonetim'); router.refresh();
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <form onSubmit={verify} className="card" style={{ width: 400, maxWidth: '100%' }}>
        <h2 style={{ marginBottom: 8 }}>2 adımlı doğrulama</h2>
        {qr ? (<>
          <p className="muted">İlk girişte kimlik doğrulayıcı uygulamanla (Google Authenticator, 1Password vb.) bu kodu tara, sonra uygulamadaki 6 haneli kodu gir.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="2 adımlı doğrulama QR kodu" width={180} height={180} style={{ background: '#fff', borderRadius: 12, padding: 8 }} />
          {secret && <p className="muted" style={{ wordBreak: 'break-all' }}>Elle girmek için: {secret}</p>}
        </>) : <p className="muted">Kimlik doğrulayıcı uygulamandaki 6 haneli kodu gir.</p>}
        <label htmlFor="code">Kod</label>
        <input id="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} autoComplete="one-time-code" required />
        {err && <div className="notice err" role="alert">{err}</div>}
        <p style={{ marginTop: 16 }}><button className="btn primary" style={{ width: '100%' }} disabled={busy || !factorId}>Doğrula</button></p>
      </form>
    </div>
  );
}
