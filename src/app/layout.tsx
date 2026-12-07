import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LandSure AI — Intelligent Land Record Digitization & Validation',
  description: 'Enterprise AI platform for digitizing, managing, and verifying legacy land records for revenue departments and administration.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
