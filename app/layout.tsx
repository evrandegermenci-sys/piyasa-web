import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter' });
const grotesk = Space_Grotesk({ subsets: ['latin', 'latin-ext'], weight: ['500', '700'], variable: '--font-grotesk' });

export const metadata: Metadata = {
  title: { default: 'Piyasa', template: '%s · Piyasa' },
  description: 'Şehrin piyasasına çık. Kilometreni yaz, ilinin sıralamasında yüksel.',
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${grotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
