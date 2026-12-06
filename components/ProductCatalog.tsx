'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Check,
  Plus,
  SlidersHorizontal,
  X,
  Cpu,
  ShieldCheck,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  type HardwareProduct,
  type ProductCategory,
  formatToman,
  formatPersianCount,
} from '@/lib/store-data';

interface ProductCatalogProps {
  products: HardwareProduct[];
  selectedCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  onAddToCart: (product: HardwareProduct) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const CATEGORY_ORDER: (ProductCategory | 'all')[] = [
  'all',
  'gpu',
  'cpu',
  'motherboard',
  'memory',
  'cooling',
  'workstation',
  'display',
];

export default function ProductCatalog({
  products,
  selectedCategory,
  onSelectCategory,
  onAddToCart,
}: ProductCatalogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<HardwareProduct | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const handleAdd = (product: HardwareProduct) => {
    if (product.stock <= 0) return;
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1100);
  };

  return (
    <section
      id="catalog"
      className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-blue-700">
              موجودی مستقیم انبار مرکزی
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              کاتالوگ تخصصی قطعات و سخت‌افزار
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              قطعات منتخب با گارانتی رسمی شرکتی، قیمت لحظه‌ای شفاف و امکان بررسی مشخصات فنی پیش از ثبت سفارش.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[230px] flex-1 sm:flex-initial">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی قطعه، برند یا کد کالا..."
                className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                aria-label="مرتب‌سازی محصولات"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 rounded-lg border border-slate-200 bg-white pr-9 pl-4 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none cursor-pointer"
              >
                <option value="featured">پیشنهاد مهندسی</option>
                <option value="price-asc">ارزان‌ترین</option>
                <option value="price-desc">گران‌ترین</option>
              </select>
            </div>
          </div>
        </div>

        {/* Segmented Category Filter Tabs */}
        <div
          className="mt-8 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5"
          role="tablist"
          aria-label="فیلتر دسته‌بندی قطعات"
        >
          {CATEGORY_ORDER.map((catKey) => {
            const isActive = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(catKey)}
                className={`h-10 rounded-lg px-4 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                {CATEGORY_LABELS[catKey]}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Cpu className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <h3 className="mt-4 text-base font-bold text-slate-900">
              محصولی با این فیلتر یافت نشد
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              عبارت جستجو را تغییر دهید یا دسته‌بندی را روی همه قطعات قرار دهید.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onSelectCategory('all');
              }}
              className="mt-5 inline-flex h-10 items-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-blue-600 cursor-pointer"
            >
              نمایش همه قطعات
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, index) => {
              const isJustAdded = addedId === product.id;
              const isOutOfStock = product.stock <= 0;

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.3,
                    delay: (index % 4) * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:border-blue-300"
                >
                  {/* Neutral Dark Studio Product Backdrop */}
                  <button
                    type="button"
                    onClick={() => setActiveProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                    aria-label={`مشاهده جزئیات ${product.name}`}
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{product.warranty}</span>
                      </div>

                      <h3 className="mt-2 text-sm font-bold leading-snug text-slate-900 sm:text-base">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="text-right hover:text-blue-700 transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p
                        dir="ltr"
                        className="mt-1.5 text-right font-mono text-xs text-slate-500 truncate"
                      >
                        {product.specs.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-extrabold tabular-nums text-slate-950 sm:text-base">
                          {formatToman(product.price)}
                        </span>
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            isOutOfStock ? 'text-rose-600' : 'text-slate-500'
                          }`}
                        >
                          {isOutOfStock
                            ? 'ناموجود'
                            : `موجود: ${formatPersianCount(product.stock)}`}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleAdd(product)}
                          className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm ${
                            isJustAdded
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-900 text-white hover:bg-blue-600'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>اضافه شد</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" aria-hidden="true" />
                              <span>افزودن</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          مشخصات
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Technical Datasheet Modal */}
      <AnimatePresence>
        {activeProduct && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdp-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white"
            >
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="بستن پنجره مشخصات"
                className="absolute left-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="relative aspect-[4/3] bg-slate-900 md:col-span-5 md:aspect-auto md:min-h-[340px]">
                  <Image
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>

                <div className="p-6 md:col-span-7 md:p-7">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span>{activeProduct.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeProduct.sku}</span>
                  </div>

                  <h3
                    id="pdp-modal-title"
                    className="mt-2 text-xl font-extrabold text-slate-950"
                  >
                    {activeProduct.name}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {activeProduct.summary}
                  </p>

                  <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-200 text-sm">
                    {activeProduct.detailedSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between gap-4 py-2.5"
                      >
                        <dt className="text-slate-500">{spec.label}</dt>
                        <dd className="font-medium text-slate-900 text-left">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-5 flex items-center gap-2 text-xs text-slate-600">
                    <ShieldCheck className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    <span>{activeProduct.warranty}</span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-xs text-slate-500">قیمت مصرف‌کننده</span>
                      <span className="text-xl font-extrabold tabular-nums text-slate-950">
                        {formatToman(activeProduct.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={activeProduct.stock <= 0}
                      onClick={() => {
                        handleAdd(activeProduct);
                        setActiveProduct(null);
                      }}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>افزودن به سبد خرید</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
