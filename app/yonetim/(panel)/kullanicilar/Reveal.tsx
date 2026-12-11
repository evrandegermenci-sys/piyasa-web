'use client';
import { useState } from 'react';
import { reveal } from '../actions';

/** Maskeli alan. "Göster" bir denetim kaydı oluşturur. */
export default function Reveal({ userId, field, masked }: { userId: string; field: 'phone' | 'real_name' | 'plate'; masked: string }) {
  const [v, setV] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  return (
    <span>
      {v ?? masked}{' '}
      {!v && <button className="btn sm" onClick={async () => { const r = await reveal(userId, field); r.error ? setErr(r.error) : setV(r.value ?? ''); }}>Göster</button>}
      {err && <span className="chip red">{err}</span>}
    </span>
  );
}
