'use client';
import { useActionState } from 'react';
import { signIn } from './actions';

export default function Page() {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <form action={action} className="card" style={{ width: 400, maxWidth: '100%' }}>
        <div className="logo" style={{ marginBottom: 12 }}><i /> Piyasa Yönetim</div>
        <p className="muted">Yalnızca yetkili ekip içindir. Girişler denetim kaydına yazılır.</p>
        <label htmlFor="email">E-posta</label>
        <input id="email" name="email" type="email" required autoComplete="username" />
        <label htmlFor="password">Parola</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
        {state?.error && <div className="notice err" role="alert">{state.error}</div>}
        <p style={{ marginTop: 16 }}><button className="btn primary" style={{ width: '100%' }} disabled={pending}>{pending ? 'Giriş yapılıyor…' : 'Giriş yap'}</button></p>
        <p className="muted">Sonraki adımda 2 adımlı doğrulama kodu istenir.</p>
      </form>
    </div>
  );
}
