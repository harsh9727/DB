import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { GoogleFontsLoader } from '@/components/layout/GoogleFontsLoader';
import './globals.css';

const handwritingFont = localFont({
  src: '../../public/fonts/handwriting-font.ttf',
  variable: '--font-handwriting',
  display: 'swap',
});

const calligraphyFont = localFont({
  src: '../../public/fonts/calligraphy-font.ttf',
  variable: '--font-calligraphy',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'A Little Surprise Awaits You ❤️',
  description: 'A special birthday journey created just for you with love.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1b0307',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`h-full w-full overflow-x-hidden ${handwritingFont.variable} ${calligraphyFont.variable}`}>
      <body className="min-h-[100dvh] h-full w-full overflow-x-hidden overflow-y-hidden bg-burgundy-velvet text-cream-50 antialiased select-none">
        <GoogleFontsLoader />
        {children}
      </body>
    </html>
  );
}
