'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Cpu,
  CreditCard,
} from 'lucide-react';
import {
  HERO_WAVE_SLIDES,
  type ProductCategory,
  formatPersianCount,
} from '@/lib/store-data';

interface WavyHeroSliderProps {
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onOpenMemberRegister: () => void;
}

const TRUST_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'گارانتی اصلی و فاکتور رسمی',
    desc: 'تمامی قطعات با سریال ثبت‌شده و گارانتی تعویض شرکتی عرضه می‌شوند.',
  },
  {
    icon: Cpu,
    title: 'تست کنترل کیفیت ۲۴ ساعته',
    desc: 'سیستم‌های اسمبل‌شده پیش از بسته‌بندی زیر بار حرارتی کامل تست می‌شوند.',
  },
  {
    icon: Truck,
    title: 'ارسال ایمن با فوم ضدضربه',
    desc: 'تحویل فوری در تهران و ارسال بیمه‌شده به سراسر کشور با بسته‌بندی مهندسی.',
  },
  {
    icon: CreditCard,
    title: 'پرداخت امن و رهگیری آنلاین',
    desc: 'درگاه شبیه‌ساز بانکی همراه با صدور فوری کد پیگیری و پشتیبانی مستقیم.',
  },
];

export default function WavyHeroSlider({
  onSelectCategory,
  onOpenMemberRegister,
}: WavyHeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = HERO_WAVE_SLIDES.length;
  const activeSlide = HERO_WAVE_SLIDES[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleExploreSlide = () => {
    onSelectCategory(activeSlide.targetCategory);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="showcase" className="relative bg-slate-50">
      {/* Deep Obsidian & Cobalt Sapphire Wavy Slider Canvas */}
      <div
        className="relative overflow-hidden bg-[#070B12] text-slate-100"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Cool Sapphire & Titanium Ambient Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,0.18),transparent_50%),radial-gradient(circle_at_82%_75%,rgba(14,165,233,0.12),transparent_55%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-28 sm:px-6 sm:pt-16 sm:pb-36 lg:px-8 lg:pt-20 lg:pb-40">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <p className="text-sm font-semibold text-sky-400">
                    {activeSlide.kicker}
                  </p>

                  <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.85rem]">
                    {activeSlide.title}
                  </h1>

                  <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                    {activeSlide.subtitle}
                  </p>

                  <p
                    dir="ltr"
                    className="text-right font-mono text-xs tracking-wide text-slate-400 sm:text-sm"
                  >
                    {activeSlide.highlightSpec}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={handleExploreSlide}
                      className="inline-flex h-12 items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-500 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      <span>{activeSlide.ctaLabel}</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onOpenMemberRegister}
                      className="inline-flex h-12 items-center rounded-lg border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-blue-500/60 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      ثبت‌نام عضویت سریع
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Wavy Slide Pagination Controls */}
              <div className="mt-10 flex items-center justify-between border-t border-slate-800/90 pt-6">
                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label="اسلایدهای ویترین"
                >
                  {HERO_WAVE_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`اسلاید ${idx + 1}: ${slide.kicker}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 font-mono text-xs font-semibold tabular-nums transition-colors duration-150 cursor-pointer ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-900/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        ۰{formatPersianCount(idx + 1)}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="اسلاید قبلی"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-300 transition-colors hover:border-blue-500/50 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="اسلاید بعدی"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-300 transition-colors hover:border-blue-500/50 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Hardware Photography Column with Liquid Wave Overlay */}
            <div className="relative lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 lg:h-full lg:min-h-[380px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.id}
                    initial={{ opacity: 0, scale: 1.04, x: -24 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.98, x: 24 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#070B12]/80 via-[#070B12]/20 to-transparent"
                    />
                    {/* Animated Wavy Sapphire Crest inside slide frame */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 1200 120"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -bottom-1 left-0 h-14 w-[112%] text-blue-500/25 animate-wave-reverse"
                    >
                      <path
                        d="M0,45 C180,95 360,5 540,55 C720,105 920,15 1200,60 L1200,120 L0,120 Z"
                        fill="currentColor"
                      />
                    </svg>
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div className="text-xs font-medium text-slate-200">
                    <span>پارس سیلیکون</span>
                    <span className="mx-2 text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums text-sky-300">
                      {formatPersianCount(activeIndex + 1)} /{' '}
                      {formatPersianCount(totalSlides)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Layered Animated Cobalt Wave Divider at Hero Bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 overflow-hidden sm:h-28"
        >
          {/* Back translucent cobalt blue wave */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-full w-[112%] text-blue-600/30 animate-wave-slow"
          >
            <path
              d="M0,74 C220,140 440,12 720,82 C1000,152 1220,24 1440,78 L1440,160 L0,160 Z"
              fill="currentColor"
            />
          </svg>

          {/* Mid cool ice-cyan wave */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-full w-[112%] text-sky-200/25 animate-wave-reverse"
          >
            <path
              d="M0,96 C260,26 520,136 810,72 C1080,14 1260,118 1440,86 L1440,160 L0,160 Z"
              fill="currentColor"
            />
          </svg>

          {/* Foreground solid canvas wave matching bg-slate-50 */}
          <svg
            viewBox="0 0 1440 160"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-[86%] w-full text-slate-50"
          >
            <path
              d="M0,88 C240,144 480,32 760,84 C1040,136 1260,44 1440,94 L1440,160 L0,160 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>

      {/* Full-Width 4-Column Engineering Commitment Strip */}
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_HIGHLIGHTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.32,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
