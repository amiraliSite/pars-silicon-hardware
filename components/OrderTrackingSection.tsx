'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  PackageCheck,
  Send,
  CheckCircle2,
  ClipboardList,
  AlertCircle,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  type OrderRecord,
  type TrackingRequestRecord,
  formatToman,
  formatPersianCount,
} from '@/lib/store-data';

interface OrderTrackingSectionProps {
  orders: OrderRecord[];
  activeLookupCode: string;
  onCreateTrackingRequest: (payload: {
    trackingCode: string;
    customerName: string;
    phone: string;
    subject: string;
    message: string;
  }) => TrackingRequestRecord;
}

const PIPELINE_STEPS = [
  { key: 'pending', title: 'تأیید پرداخت' },
  { key: 'testing', title: 'تست سلامت فنی' },
  { key: 'shipped', title: 'ارسال با پیک' },
  { key: 'delivered', title: 'تحویل به خریدار' },
] as const;

export default function OrderTrackingSection({
  orders,
  activeLookupCode,
  onCreateTrackingRequest,
}: OrderTrackingSectionProps) {
  const [query, setQuery] = useState(activeLookupCode || 'PS-1042');
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqTrackingCode, setReqTrackingCode] = useState('PS-1042');
  const [reqSubject, setReqSubject] = useState('پیگیری وضعیت ارسال مرسوله');
  const [reqMessage, setReqMessage] = useState('');
  const [reqError, setReqError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<TrackingRequestRecord | null>(null);

  useEffect(() => {
    if (!activeLookupCode) return;
    const timer = window.setTimeout(() => {
      setQuery(activeLookupCode);
      setReqTrackingCode(activeLookupCode);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeLookupCode]);

  const normalizedQuery = query.trim().toLowerCase();
  const matchedOrder = orders.find(
    (ord) =>
      ord.trackingCode.toLowerCase() === normalizedQuery ||
      ord.customerPhone.replace(/\D/g, '') === normalizedQuery.replace(/\D/g, '')
  );

  const activeStepIndex = matchedOrder
    ? ORDER_STATUS_META[matchedOrder.status].stepIndex
    : -1;

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (reqName.trim().length < 2) {
      setReqError('لطفاً نام خود را وارد کنید.');
      return;
    }
    if (reqPhone.replace(/\D/g, '').length < 10) {
      setReqError('لطفاً شماره تماس معتبر وارد نمایید.');
      return;
    }
    if (reqMessage.trim().length < 8) {
      setReqError('لطفاً شرح درخواست پیگیری خود را حداقل در یک جمله بنویسید.');
      return;
    }

    setReqError(null);
    const created = onCreateTrackingRequest({
      trackingCode: reqTrackingCode.trim() || 'عمومی',
      customerName: reqName.trim(),
      phone: reqPhone.trim(),
      subject: reqSubject,
      message: reqMessage.trim(),
    });
    setSubmittedRequest(created);
    setReqMessage('');
  };

  return (
    <section
      id="tracking"
      className="border-t border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-blue-700">
            پشتیبانی و رهگیری آنلاین
          </p>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            پیگیری لحظه‌ای و ثبت درخواست سفارش
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            با وارد کردن کد رهگیری یا شماره موبایل، وضعیت آماده‌سازی و ارسال قطعات را ببینید یا درخواست پیگیری مستقیم ثبت کنید.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Column 1: Live Order Pipeline Lookup */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <PackageCheck
                    className="h-5 w-5 text-blue-700"
                    aria-hidden="true"
                  />
                  <span>استعلام وضعیت مرسوله</span>
                </h3>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500">نمونه‌ها:</span>
                  {orders.slice(0, 3).map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() => {
                        setQuery(ord.trackingCode);
                        setReqTrackingCode(ord.trackingCode);
                      }}
                      className={`rounded-md px-2 py-1 font-mono font-semibold transition-colors cursor-pointer ${
                        query.toUpperCase() === ord.trackingCode
                          ? 'bg-blue-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-600'
                      }`}
                    >
                      {ord.trackingCode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-4">
                <Search
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="PS-1042 or 09123489210"
                  aria-label="جستجوی کد رهگیری یا شماره تماس"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-10 pl-4 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {matchedOrder ? (
                <div className="mt-6 space-y-6">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-bold text-slate-950">
                          {matchedOrder.trackingCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>خریدار: {matchedOrder.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          {matchedOrder.customerPhone}
                        </span>
                      </div>

                      <span
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                          ORDER_STATUS_META[matchedOrder.status].colorClass
                        }`}
                      >
                        {ORDER_STATUS_META[matchedOrder.status].badgeText}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      آدرس ارسال: {matchedOrder.customerAddress}
                    </p>

                    <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700">
                      {matchedOrder.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex items-center justify-between gap-3"
                        >
                          <span>
                            {item.name} × {formatPersianCount(item.quantity)}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-900">
                            {formatToman(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 4-Step Fulfillment Timeline */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {PIPELINE_STEPS.map((step, index) => {
                      const isDone = index <= activeStepIndex;
                      const isCurrent = index === activeStepIndex;
                      return (
                        <div
                          key={step.key}
                          className={`rounded-xl border p-3.5 transition-colors ${
                            isDone
                              ? 'border-blue-600/40 bg-white'
                              : 'border-slate-200 bg-slate-100/70 opacity-70'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${
                                isDone ? 'text-blue-700' : 'text-slate-400'
                              }`}
                            >
                              ۰{formatPersianCount(index + 1)}
                            </span>
                            {isDone && (
                              <CheckCircle2
                                className={`h-4 w-4 ${
                                  isCurrent ? 'text-blue-600' : 'text-emerald-600'
                                }`}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="mt-2 text-xs font-bold text-slate-900">
                            {step.title}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-center">
                  <p className="text-sm font-bold text-slate-900">
                    سفارشی با این کد رهگیری یا شماره تماس پیدا نشد
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    کدهای آماده تست مانند PS-1042 یا کد رهگیری سفارش جدید خود را وارد کنید.
                  </p>
                </div>
              )}
            </div>

            {matchedOrder && (
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs text-slate-500">
                <span>آخرین به‌روزرسانی: {matchedOrder.updatedAt}</span>
                <span className="font-bold tabular-nums text-slate-900">
                  مبلغ کل: {formatToman(matchedOrder.total)}
                </span>
              </div>
            )}
          </motion.div>

          {/* Column 2: Submit Follow-Up Request */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ClipboardList className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <span>ثبت درخواست پیگیری سفارش</span>
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              درخواست شما بلافاصله با کد پیگیری اختصاصی برای واحد پشتیبانی ارسال ثبت می‌شود.
            </p>

            {submittedRequest ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span className="text-sm font-bold">
                    درخواست پیگیری با موفقیت ثبت شد
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  شماره پیگیری درخواست شما{' '}
                  <span dir="ltr" className="font-mono font-bold text-slate-950">
                    {submittedRequest.requestCode}
                  </span>{' '}
                  است و کارشناسان ارسال در اولین فرصت تماس می‌گیرند.
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setSubmittedRequest(null)}
                    className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                  >
                    ثبت درخواست دیگر
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitRequest} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="req-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      نام و نام خانوادگی *
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      value={reqName}
                      onChange={(e) => setReqName(e.target.value)}
                      placeholder="نام خریدار"
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-phone"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      شماره تماس *
                    </label>
                    <input
                      id="req-phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={reqPhone}
                      onChange={(e) => setReqPhone(e.target.value)}
                      placeholder="0912..."
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-left font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="req-code"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      کد رهگیری سفارش
                    </label>
                    <input
                      id="req-code"
                      type="text"
                      dir="ltr"
                      value={reqTrackingCode}
                      onChange={(e) => setReqTrackingCode(e.target.value)}
                      placeholder="PS-1042"
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-left font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-subject"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      موضوع درخواست
                    </label>
                    <select
                      id="req-subject"
                      value={reqSubject}
                      onChange={(e) => setReqSubject(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none cursor-pointer"
                    >
                      <option value="پیگیری وضعیت ارسال مرسوله">
                        پیگیری وضعیت ارسال مرسوله
                      </option>
                      <option value="تغییر آدرس یا زمان تحویل">
                        تغییر آدرس یا زمان تحویل
                      </option>
                      <option value="درخواست فاکتور رسمی شرکتی">
                        درخواست فاکتور رسمی شرکتی
                      </option>
                      <option value="تست فنی و ارتقای قطعات">
                        تست فنی و ارتقای قطعات
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="req-message"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    توضیحات درخواست *
                  </label>
                  <textarea
                    id="req-message"
                    rows={3}
                    required
                    value={reqMessage}
                    onChange={(e) => setReqMessage(e.target.value)}
                    placeholder="جزئیات درخواست پیگیری یا هماهنگی ارسال خود را بنویسید..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>

                {reqError && (
                  <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{reqError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>ثبت درخواست پیگیری</span>
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
