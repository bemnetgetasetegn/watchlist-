import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Our Movie Date ❤️ — Movie nights are better together',
  description: 'A romantic shared movie watchlist for couples. Discover, watch, and remember movies together.',
  keywords: ['movies', 'couples', 'watchlist', 'date night', 'romantic'],
  openGraph: {
    title: 'Our Movie Date ❤️',
    description: 'Movie nights are better together',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.className} bg-dark text-text-primary antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
