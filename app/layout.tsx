import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from './components/Toaster';
import { ServiceWorkerRegister } from './components/ServiceWorkerRegister';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'TOP 3 — Liquid Focus',
  description:
    'TOP 3 keeps your daily, weekly, monthly, and quarterly priorities tight, tactile, and local-first.',
  authors: [{ name: 'TOP 3' }]
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased bg-slate-950 text-white selection:bg-accent/40 selection:text-white`}
      >
        <ServiceWorkerRegister />
        <div className="relative min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-aurora" />
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}
