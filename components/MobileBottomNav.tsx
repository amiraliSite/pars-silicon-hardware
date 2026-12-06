'use client';

import { useState } from 'react';
import { Sparkles, Cpu, PackageSearch, ShoppingBag } from 'lucide-react';
import { formatPersianCount } from '@/lib/store-data';

interface MobileBottomNavProps {
  cartCount: number;
  onOpenCart: () => void;
}

type BottomTab = 'showcase' | 'catalog' | 'tracking' | 'cart';

export default function MobileBottomNav({
  cartCount,
  onOpenCart,
}: MobileBottomNavProps) {
  const [activeTab, setActiveTab] = useState<BottomTab>('showcase');

  const navigateToSection = (tab: Exclude<BottomTab, 'cart'>, sectionId: string) => {
    setActiveTab(tab);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="ناوبری پایین موبایل"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        <button
          type="button"
          onClick={() => navigateToSection('showcase', 'showcase')}
          className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'showcase'
              ? 'text-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <span>ویترین</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToSection('catalog', 'catalog')}
          className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'catalog'
              ? 'text-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <span>محصولات</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToSection('tracking', 'tracking')}
          className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'tracking'
              ? 'text-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <PackageSearch className="h-5 w-5" aria-hidden="true" />
          <span>پیگیری</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('cart');
            onOpenCart();
          }}
          className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
            activeTab === 'cart'
              ? 'text-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -left-2.5 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold tabular-nums text-white">
                {formatPersianCount(cartCount)}
              </span>
            )}
          </div>
          <span>سبد خرید</span>
        </button>
      </div>
    </nav>
  );
}
