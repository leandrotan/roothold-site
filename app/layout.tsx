import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans/300.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://roothold.ai'),
  title: 'Roothold · Where products take root',
  description: 'Roothold creates and grows technology products: ROOTVEIL for proven security, Rootnia for AI that works inside your rules.',
  icons: { icon: '/brand/roothold-avatar.png' },
  openGraph: {
    title: 'Roothold · Where products take root',
    description: 'Technology products built to last: ROOTVEIL and Rootnia.',
    images: ['/brand/roothold-avatar.png'],
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
