'use client';

import { ShoppingBag } from 'lucide-react';
import { formatPersianCount } from '@/lib/store-data';

interface StoreHeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenSignup: () => void;
}

const DESKTOP_NAV_LINKS = [
  { href: '#showcase', label: 'ویترین قطعات' },
  { href: '#catalog', label: 'کاتالوگ قطعات' },
  { href: '#tracking', label: 'پیگیری سفارش' },
];

export default function StoreHeader({
  cartCount,
  onOpenCart,
  onOpenSignup,
}: StoreHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-13 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#showcase"
          className="text-base font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0 md:text-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          پارس سیلیکون
        </a>

        {/* Zone 2: Desktop Single-Line Navigation (Zero Mobile Drawer/Hamburger) */}
        <nav
          aria-label="منوی اصلی فروشگاه"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {DESKTOP_NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-slate-600 hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:bg-blue-600 after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenSignup}
            className="relative py-1 text-slate-600 hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:bg-blue-600 after:transition-transform after:duration-200 hover:after:scale-x-100"
          >
            ثبت‌نام عضویت
          </button>
        </nav>

        {/* Zone 3: Single Primary Action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-600 whitespace-nowrap shrink-0 cursor-pointer md:h-10 md:px-4 md:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>سبد خرید</span>
            <span className="tabular-nums text-sky-300">
              ({formatPersianCount(cartCount)})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
