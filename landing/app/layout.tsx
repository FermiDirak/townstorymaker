import type { Metadata, Viewport } from 'next';
import { Nunito } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const nunito = Nunito({ subsets: ['latin'], variable: '--font-nunito' });

const title = 'TownStoryMaker: write a story, get an “In this town” video';
const description = 'A Mac and Windows app that turns your script into a vertical “In this town” video. Your AI agent builds the shots. $19.99, paid once.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title,
  description,
  openGraph: { title, description, type: 'website', images: [{ url: '/videos/trailer.jpg', width: 1280, height: 720 }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#a5daf6' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={nunito.variable}>
      <head>
        {/* A map of the site for AI agents. */}
        <link rel="describedby" type="text/plain" href="/llms.txt" />
      </head>
      <body>{children}</body>
    </html>
  );
}
