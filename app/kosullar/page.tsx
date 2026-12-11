import type { Metadata } from 'next';
import { LegalPage } from '@/components/Legal';

export const metadata: Metadata = { title: 'Kullanım Koşulları' };
export const revalidate = 300;
export default function Page() { return <LegalPage kind="terms" />; }
