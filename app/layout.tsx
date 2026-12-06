import type { Metadata } from 'next';
import { Vazirmatn, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'پارس سیلیکون | فروشگاه تخصصی قطعات کامپیوتر و سخت‌افزار مهندسی',
  description:
    'مرجع تخصصی فروش قطعات کامپیوتر، کارت گرافیک، پردازنده و ورک‌استیشن با اسلایدر موجی، درگاه پرداخت شبیه‌ساز و پیگیری لحظه‌ای سفارش.',
  openGraph: {
    title: 'پارس سیلیکون | فروشگاه تخصصی قطعات کامپیوتر',
    description:
      'فروشگاه سخت‌افزار و قطعات کامپیوتر با اسلایدر موجی، درگاه پرداخت شبیه‌ساز و پیگیری سفارش.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'پارس سیلیکون | فروشگاه قطعات کامپیوتر',
    description:
      'Modern Persian RTL PC hardware e-commerce platform with wavy hero slider, simulated payment gateway, and live order tracking.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased transition-colors duration-200 selection:bg-blue-600/20 selection:text-blue-950"
      >
        {children}
      </body>
    </html>
  );
}
