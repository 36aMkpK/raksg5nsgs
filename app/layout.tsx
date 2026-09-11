import type { Metadata } from 'next';
import './globals.css';

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'HDFilms — Ֆիլմեր և սերիալներ', template: '%s | HDFilms' },
  description: 'Ֆիլմերի և սերիալների ժամանակակից կատալոգ՝ հայերեն, ռուսերեն և անգլերեն միջերեսով։',
  applicationName: 'HDFilms',
  openGraph: { siteName: 'HDFilms', type: 'website', locale: 'hy_AM' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="hy"><body>{children}</body></html>;
}