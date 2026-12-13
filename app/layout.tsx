import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { MusicProvider } from '@/context/MusicContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { DemoConfigProvider } from '@/context/DemoConfigContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Birthday Template',
  description: 'Create your own birthday surprise website',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:wght@400;600;700&family=Dancing+Script:wght@400;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <DemoConfigProvider>
          <ThemeProvider>
            <MusicProvider>
              {children}
            </MusicProvider>
          </ThemeProvider>
        </DemoConfigProvider>
      </body>
    </html>
  );
}