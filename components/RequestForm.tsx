'use client';
import { useActionState } from 'react';
import { submitRequest, type FormState } from '@/app/destek/actions';

export default function RequestForm({ kind, askPhone, askMessage = true, button }: { kind: 'support' | 'deletion' | 'kvkk'; askPhone?: boolean; askMessage?: boolean; button: string }) {
  const [state, action, pending] = useActionState(submitRequest.bind(null, kind), null as FormState);
  if (state?.ok) return <div className="notice ok" role="status">Başvurun alındı. Yanıtı e-postana göndereceğiz. İlk yanıt hedefimiz 48 saattir.</div>;
  return (
    <form action={action}>
      <div className="hp" aria-hidden="true"><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label htmlFor="email">E-posta</label>
      <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" />
      {askPhone && (<><label htmlFor="phone">Hesaba bağlı telefon numarası</label><input id="phone" name="phone" inputMode="tel" maxLength={30} placeholder="+90 5.. ... .. .." /></>)}
      {kind === 'support' && (<><label htmlFor="subject">Konu</label><input id="subject" name="subject" maxLength={160} /></>)}
      {askMessage && (<><label htmlFor="message">Açıklama</label><textarea id="message" name="message" maxLength={4000} required={kind !== 'deletion'} /></>)}
      {state?.error && <div className="notice err" role="alert">{state.error}</div>}
      <p style={{ marginTop: 16 }}><button className="btn primary" disabled={pending}>{pending ? 'Gönderiliyor…' : button}</button></p>
    </form>
  );
}
