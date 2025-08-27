import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import './globals.css';
import { PT_Sans } from 'next/font/google';
import { APP_TITLE } from '@/config';

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: APP_TITLE,
  description: 'Système de Gestion de Pharmacie',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
       <body className={`min-h-screen bg-background font-sans antialiased ${ptSans.variable}`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}