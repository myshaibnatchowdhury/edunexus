import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/lib/context/appContext';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'EduNexus — Smart Education. Better Tomorrow.',
  description: 'Next-Generation School Management & Enterprise Academic Platform with Supabase',
  icons: {
    icon: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="antialiased min-h-screen bg-[#F8F8F1] text-[#17251F]">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
