'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Lock,
  UserPlus,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  type HardwareProduct,
  type MemberRecord,
  type OrderRecord,
  formatToman,
  formatPersianCount,
} from '@/lib/store-data';

export interface CartItem {
  product: HardwareProduct;
  quantity: number;
}

export type DrawerMode = 'cart' | 'shipping' | 'gateway' | 'receipt' | 'signup';

interface CartGatewayDrawerProps {
  isOpen: boolean;
  step: DrawerMode;
  onChangeStep: (mode: DrawerMode) => void;
  onClose: () => void;
  cartItems: CartItem[];
  members: MemberRecord[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onRegisterMember: (payload: {
    fullName: string;
    phone: string;
    address: string;
    postalCode?: string;
    source: 'checkout' | 'signup';
  }) => MemberRecord;
  onCompleteOrder: (payload: {
    member: MemberRecord;
    cardMasked: string;
  }) => OrderRecord;
  onTrackNewOrder: (trackingCode: string) => void;
}

function detectBankName(digits: string): string {
  if (digits.startsWith('603799')) return 'بانک ملی ایران';
  if (digits.startsWith('610433')) return 'بانک ملت';
  if (digits.startsWith('621986')) return 'بانک سامان';
  if (digits.startsWith('502229')) return 'بانک پاسارگاد';
  if (digits.startsWith('622106')) return 'بانک پارسیان';
  if (digits.startsWith('589210')) return 'بانک سپه';
  return 'شبکه بانکی شتاب';
}

function formatCardDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
}

export default function CartGatewayDrawer({
  isOpen,
  step,
  onChangeStep,
  onClose,
  cartItems,
  members,
  onUpdateQuantity,
  onRemoveItem,
  onRegisterMember,
  onCompleteOrder,
  onTrackNewOrder,
}: CartGatewayDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [signupSuccessMember, setSignupSuccessMember] =
    useState<MemberRecord | null>(null);
  const [activeMember, setActiveMember] = useState<MemberRecord | null>(null);

  const [cardNumber, setCardNumber] = useState('');
  const [cvv2, setCvv2] = useState('');
  const [expMonth, setExpMonth] = useState('07');
  const [expYear, setExpYear] = useState('06');
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [gatewayError, setGatewayError] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(590);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  const setStep = (next: DrawerMode) => {
    setFormError(null);
    setGatewayError(null);
    setSignupSuccessMember(null);
    if (next === 'gateway') {
      setSecondsLeft(590);
    }
    onChangeStep(next);
  };

  useEffect(() => {
    if (!isOpen || step !== 'gateway') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, step]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 30000000 || subtotal === 0 ? 0 : 350000;
  const grandTotal = subtotal + shippingFee;

  const validateCustomerFields = (): boolean => {
    if (fullName.trim().length < 3) {
      setFormError('لطفاً نام و نام خانوادگی کامل را وارد کنید.');
      return false;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setFormError('لطفاً شماره تماس معتبر (مثلاً 09123456789) وارد نمایید.');
      return false;
    }
    if (address.trim().length < 10) {
      setFormError('لطفاً آدرس دقیق پستی شامل شهر و خیابان را وارد کنید.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handlePrefillMember = (memberId: string) => {
    const found = members.find((m) => m.id === memberId);
    if (!found) return;
    setFullName(found.fullName);
    setPhone(found.phone);
    setAddress(found.address);
    setPostalCode(found.postalCode || '');
    setFormError(null);
  };

  const handleSignupOnly = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCustomerFields()) return;
    const member = onRegisterMember({
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      source: 'signup',
    });
    setActiveMember(member);
    setSignupSuccessMember(member);
  };

  const handleProceedToGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCustomerFields()) return;
    const member = onRegisterMember({
      fullName: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      postalCode: postalCode.trim(),
      source: 'checkout',
    });
    setActiveMember(member);
    setSecondsLeft(590);
    setGatewayError(null);
    setStep('gateway');
  };

  const handleRequestOtp = () => {
    const randomOtp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(randomOtp);
    setOtpCode(randomOtp);
    setGatewayError(null);
  };

  const handleFillDemoCard = () => {
    setCardNumber('6037991844219084');
    setCvv2('642');
    setExpMonth('08');
    setExpYear('07');
    const demoOtp = '492815';
    setGeneratedOtp(demoOtp);
    setOtpCode(demoOtp);
    setGatewayError(null);
  };

  const handleSubmitGateway = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length !== 16) {
      setGatewayError('شماره کارت بانکی باید دقیقاً ۱۶ رقم باشد.');
      return;
    }
    if (cvv2.trim().length < 3 || cvv2.trim().length > 4) {
      setGatewayError('کد امنیتی CVV2 باید ۳ یا ۴ رقم باشد.');
      return;
    }
    if (otpCode.trim().length < 5) {
      setGatewayError(
        'لطفاً رمز پویای ۵ تا ۸ رقمی را وارد کنید (یا دکمه دریافت رمز پویا را بزنید).'
      );
      return;
    }
    if (!activeMember) {
      setGatewayError('اطلاعات خریدار یافت نشد. لطفاً به مرحله قبل بازگردید.');
      return;
    }

    setGatewayError(null);
    setIsProcessingPayment(true);

    window.setTimeout(() => {
      const masked = `${digits.slice(0, 4)}-${digits.slice(4, 8)}-••••-${digits.slice(
        12,
        16
      )}`;
      const newOrder = onCompleteOrder({
        member: activeMember,
        cardMasked: masked,
      });
      setIsProcessingPayment(false);
      setCompletedOrder(newOrder);
      setStep('receipt');
    }, 850);
  };

  const timerFormatted = `${String(Math.floor(secondsLeft / 60)).padStart(
    2,
    '0'
  )}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="سبد خرید و درگاه پرداخت"
        >
          <motion.div
            initial={{ x: '-100%', opacity: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0.8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-950">
                  {step === 'cart' && 'سبد خرید قطعات'}
                  {step === 'shipping' && 'ثبت مشخصات عضویت و آدرس ارسال'}
                  {step === 'gateway' && 'شبیه‌ساز درگاه پرداخت الکترونیک شتاب'}
                  {step === 'receipt' && 'رسید پرداخت و کد رهگیری سفارش'}
                  {step === 'signup' && 'ثبت‌نام سریع عضویت مشتریان'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {step === 'gateway'
                    ? 'محیط امن شبیه‌سازی‌شده شاپرک · بدون کسر وجه واقعی'
                    : 'پارس سیلیکون · ثبت خودکار سفارش و صدور آنی کد رهگیری'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="بستن"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mode Switcher */}
            {(step === 'cart' || step === 'signup') && (
              <div className="flex gap-1 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className={`h-9 flex-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    step === 'cart'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  سبد خرید (
                  {formatPersianCount(
                    cartItems.reduce((s, i) => s + i.quantity, 0)
                  )}
                  )
                </button>
                <button
                  type="button"
                  onClick={() => setStep('signup')}
                  className={`h-9 flex-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    step === 'signup'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  ثبت‌نام عضویت جدید
                </button>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {step === 'cart' && (
                <>
                  {cartItems.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                      <CreditCard
                        className="h-12 w-12 text-slate-300"
                        aria-hidden="true"
                      />
                      <h3 className="mt-4 text-base font-bold text-slate-900">
                        سبد خرید شما در حال حاضر خالی است
                      </h3>
                      <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                        قطعات مورد نظر خود را از کاتالوگ انتخاب کنید یا برای ثبت عضویت به تب ثبت‌نام بروید.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-6 inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                      >
                        مشاهده قطعات کامپیوتر
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cartItems.map(({ product, quantity }) => (
                        <div
                          key={product.id}
                          className="flex gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5"
                        >
                          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-900">
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="96px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs text-slate-500">
                                  {product.categoryLabel}
                                </p>
                                <h3 className="text-sm font-bold text-slate-900">
                                  {product.name}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id)}
                                aria-label={`حذف ${product.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center rounded-lg border border-slate-200">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(product.id, -1)}
                                  aria-label="کاهش تعداد"
                                  className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-8 text-center text-xs font-bold tabular-nums text-slate-900">
                                  {formatPersianCount(quantity)}
                                </span>
                                <button
                                  type="button"
                                  disabled={quantity >= product.stock}
                                  onClick={() => onUpdateQuantity(product.id, 1)}
                                  aria-label="افزایش تعداد"
                                  className="inline-flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-40"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <span className="text-sm font-extrabold tabular-nums text-slate-950">
                                {formatToman(product.price * quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {(step === 'shipping' || step === 'signup') && (
                <div className="space-y-5">
                  {signupSuccessMember ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                      <CheckCircle2
                        className="mx-auto h-10 w-10 text-emerald-700"
                        aria-hidden="true"
                      />
                      <h3 className="mt-3 text-base font-extrabold text-slate-950">
                        عضویت با موفقیت ثبت شد
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-700">
                        مشخصات{' '}
                        <span className="font-bold">
                          {signupSuccessMember.fullName}
                        </span>{' '}
                        با شماره تماس{' '}
                        <span dir="ltr" className="font-mono font-semibold">
                          {signupSuccessMember.phone}
                        </span>{' '}
                        در سامانه مشتریان فروشگاه ثبت گردید.
                      </p>
                      <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <button
                          type="button"
                          onClick={onClose}
                          className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                        >
                          ادامه خرید قطعات
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep('cart')}
                          className="inline-flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          مشاهده سبد خرید
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form
                      id="member-checkout-form"
                      onSubmit={
                        step === 'shipping'
                          ? handleProceedToGateway
                          : handleSignupOnly
                      }
                      className="space-y-4"
                    >
                      {members.length > 0 && step === 'shipping' && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                          <label
                            htmlFor="existing-member-select"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            انتخاب از اعضای ثبت‌نام‌شده قبلی (اختیاری)
                          </label>
                          <select
                            id="existing-member-select"
                            defaultValue=""
                            onChange={(e) => handlePrefillMember(e.target.value)}
                            className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="" disabled>
                              ثبت عضو جدید یا انتخاب مشتری...
                            </option>
                            {members.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.fullName} — {m.phone}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="buyer-name"
                          className="block text-xs font-semibold text-slate-800"
                        >
                          نام و نام خانوادگی *
                        </label>
                        <input
                          id="buyer-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="مثلاً: محمدرضا شریفی"
                          className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="buyer-phone"
                            className="block text-xs font-semibold text-slate-800"
                          >
                            شماره تماس همراه *
                          </label>
                          <input
                            id="buyer-phone"
                            type="tel"
                            dir="ltr"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="09123456789"
                            className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="buyer-postal"
                            className="block text-xs font-semibold text-slate-800"
                          >
                            کد پستی (اختیاری)
                          </label>
                          <input
                            id="buyer-postal"
                            type="text"
                            dir="ltr"
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value)}
                            placeholder="1998834112"
                            className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-left font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="buyer-address"
                          className="block text-xs font-semibold text-slate-800"
                        >
                          آدرس کامل تحویل سفارش *
                        </label>
                        <textarea
                          id="buyer-address"
                          rows={3}
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="استان، شهر، خیابان، پلاک و واحد..."
                          className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      {formError && (
                        <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{formError}</span>
                        </div>
                      )}

                      {step === 'signup' && (
                        <button
                          type="submit"
                          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>تکمیل ثبت‌نام عضویت</span>
                        </button>
                      )}
                    </form>
                  )}
                </div>
              )}

              {step === 'gateway' && (
                <form
                  id="simulated-gateway-form"
                  onSubmit={handleSubmitGateway}
                  className="space-y-5"
                >
                  <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-4 text-white">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>درگاه پرداخت اینترنتی شبیه‌ساز شاپرک</span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-300">
                        {timerFormatted}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span>پذیرنده: فروشگاه قطعات پارس سیلیکون</span>
                      <span className="font-mono tabular-nums">TRM-884209</span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-xs text-slate-300">مبلغ قابل پرداخت</span>
                      <span className="text-lg font-extrabold tabular-nums text-white">
                        {formatToman(grandTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5">
                    <span className="text-xs font-medium text-blue-950">
                      حالت شبیه‌ساز تست فعال است
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemoCard}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>درج اطلاعات کارت تستی</span>
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="card-number"
                        className="text-xs font-semibold text-slate-800"
                      >
                        شماره کارت ۱۶ رقمی
                      </label>
                      <span className="text-xs font-medium text-blue-700">
                        {detectBankName(cardNumber.replace(/\D/g, ''))}
                      </span>
                    </div>
                    <input
                      id="card-number"
                      type="text"
                      dir="ltr"
                      inputMode="numeric"
                      value={formatCardDisplay(cardNumber)}
                      onChange={(e) =>
                        setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))
                      }
                      placeholder="6037-9918-XXXX-XXXX"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-left font-mono text-sm tracking-wider text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label
                        htmlFor="card-cvv2"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        شماره شناسایی (CVV2)
                      </label>
                      <input
                        id="card-cvv2"
                        type="password"
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={4}
                        value={cvv2}
                        onChange={(e) =>
                          setCvv2(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="642"
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-center font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="card-month"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        ماه انقضا
                      </label>
                      <input
                        id="card-month"
                        type="text"
                        dir="ltr"
                        maxLength={2}
                        value={expMonth}
                        onChange={(e) =>
                          setExpMonth(e.target.value.replace(/\D/g, '').slice(0, 2))
                        }
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-center font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="card-year"
                        className="block text-xs font-semibold text-slate-800"
                      >
                        سال انقضا
                      </label>
                      <input
                        id="card-year"
                        type="text"
                        dir="ltr"
                        maxLength={2}
                        value={expYear}
                        onChange={(e) =>
                          setExpYear(e.target.value.replace(/\D/g, '').slice(0, 2))
                        }
                        className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-center font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="card-otp"
                      className="block text-xs font-semibold text-slate-800"
                    >
                      رمز دوم اینترنتی (رمز پویا)
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        id="card-otp"
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        maxLength={8}
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 8))
                        }
                        placeholder="رمز پویا"
                        className="h-11 flex-1 rounded-lg border border-slate-200 bg-white px-3.5 text-left font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        className="h-11 rounded-lg border border-slate-300 bg-slate-100 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        درخواست رمز پویا
                      </button>
                    </div>
                    {generatedOtp && (
                      <p className="mt-2 text-xs font-medium text-emerald-700">
                        پیامک شبیه‌سازی‌شده بانک: رمز پویای شما{' '}
                        <span dir="ltr" className="font-mono font-bold">
                          {generatedOtp}
                        </span>{' '}
                        است.
                      </p>
                    )}
                  </div>

                  {gatewayError && (
                    <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{gatewayError}</span>
                    </div>
                  )}
                </form>
              )}

              {step === 'receipt' && completedOrder && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                    <CheckCircle2
                      className="mx-auto h-11 w-11 text-emerald-700"
                      aria-hidden="true"
                    />
                    <h3 className="mt-3 text-lg font-extrabold text-slate-950">
                      تراکنش با موفقیت انجام شد
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      سفارش شما ثبت و مشخصات آن برای واحد ارسال و پیگیری ذخیره شد.
                    </p>

                    <div className="mt-4 inline-flex items-center gap-3 rounded-xl border border-emerald-300 bg-white px-5 py-2.5">
                      <span className="text-xs font-medium text-slate-500">
                        کد رهگیری سفارش:
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-base font-extrabold tracking-wider text-slate-950"
                      >
                        {completedOrder.trackingCode}
                      </span>
                    </div>
                  </div>

                  <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-4 text-xs">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-500">شماره مرجع بانکی</dt>
                      <dd dir="ltr" className="font-mono font-semibold text-slate-900">
                        {completedOrder.paymentRef}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-500">شماره کارت پرداخت‌کننده</dt>
                      <dd dir="ltr" className="font-mono font-semibold text-slate-900">
                        {completedOrder.cardMasked}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-500">نام تحویل‌گیرنده</dt>
                      <dd className="font-semibold text-slate-900">
                        {completedOrder.customerName}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-500">شماره تماس</dt>
                      <dd dir="ltr" className="font-mono font-semibold text-slate-900">
                        {completedOrder.customerPhone}
                      </dd>
                    </div>
                    <div className="py-3">
                      <dt className="text-slate-500">آدرس ارسال</dt>
                      <dd className="mt-1 leading-relaxed font-medium text-slate-800">
                        {completedOrder.customerAddress}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-slate-500">مبلغ کل پرداخت‌شده</dt>
                      <dd className="text-sm font-extrabold tabular-nums text-slate-950">
                        {formatToman(completedOrder.total)}
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => {
                      onTrackNewOrder(completedOrder.trackingCode);
                      onClose();
                    }}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                  >
                    پیگیری لحظه‌ای این سفارش
                  </button>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {step === 'cart' && cartItems.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span>جمع کل قطعات</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {formatToman(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>بیمه و ارسال ایمن ضدضربه</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {shippingFee === 0 ? 'رایگان' : formatToman(shippingFee)}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between border-t border-slate-200 pt-3">
                  <span className="text-sm font-bold text-slate-900">مبلغ نهایی</span>
                  <span className="text-lg font-extrabold tabular-nums text-slate-950">
                    {formatToman(grandTotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('shipping')}
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                >
                  <span>ادامه، ثبت مشخصات و پرداخت</span>
                  <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" />
                </button>
              </div>
            )}

            {step === 'shipping' && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    بازگشت
                  </button>
                  <button
                    type="submit"
                    form="member-checkout-form"
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>ورود به درگاه پرداخت شبیه‌ساز</span>
                  </button>
                </div>
              </div>
            )}

            {step === 'gateway' && (
              <div className="border-t border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={() => setStep('shipping')}
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                  >
                    انصراف از تراکنش
                  </button>
                  <button
                    type="submit"
                    form="simulated-gateway-form"
                    disabled={isProcessingPayment}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isProcessingPayment
                        ? 'در حال ارتباط با شبکه بانکی...'
                        : 'پرداخت و تکمیل سفارش'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
