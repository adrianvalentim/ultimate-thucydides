import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Ultimate Thucydides',
    template: '%s · Ultimate Thucydides',
  },
  description:
    "Richard Crawley's public-domain translation, with a clearly separated modern scholarly apparatus.",
  openGraph: {
    title: 'Ultimate Thucydides',
    description: 'Crawley’s translation · Evidence · Maps · Commentary',
    type: 'website',
    images: [
      {
        url: '/og.png',
        width: 1730,
        height: 909,
        alt: 'Ultimate Thucydides — Crawley’s translation, evidence, maps, and commentary',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ultimate Thucydides',
    description: 'Crawley’s translation · Evidence · Maps · Commentary',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
