'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Users,
  ShoppingBag,
  MessageSquareText,
  Boxes,
  BarChart3,
  Search,
  Download,
  UserPlus,
  LogOut,
  ArrowRight,
  Plus,
  Minus,
  X,
  Phone,
  MapPin,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';
import {
  INITIAL_MEMBERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REQUESTS,
  ORDER_STATUS_META,
  STORAGE_KEYS,
  type HardwareProduct,
  type MemberRecord,
  type OrderRecord,
  type OrderStatus,
  type TrackingRequestRecord,
  formatToman,
  formatPersianCount,
} from '@/lib/store-data';

const ADMIN_SESSION_KEY = 'pars_silicon_vault_auth_v1';
const VALID_ADMIN_USER = 'admin';
const VALID_ADMIN_PASS = 'Pars@9040';

type AdminView = 'overview' | 'members' | 'orders' | 'requests' | 'inventory';

function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function SecretAdminPortal() {
  // Authentication & Security Gate State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin Data State
  const [products, setProducts] = useState<HardwareProduct[]>(INITIAL_PRODUCTS);
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [requests, setRequests] =
    useState<TrackingRequestRecord[]>(INITIAL_REQUESTS);
  const [hasHydrated, setHasHydrated] = useState(false);

  // UI Navigation & Inspection State
  const [activeView, setActiveView] = useState<AdminView>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    OrderStatus | 'all'
  >('all');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [newMemberModalOpen, setNewMemberModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newPostal, setNewPostal] = useState('');
  const [newMemberError, setNewMemberError] = useState<string | null>(null);

  // Hydrate auth & localStorage state safely after mount
  useEffect(() => {
    const loadAll = () => {
      try {
        if (window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'granted') {
          setIsAuthenticated(true);
        }
      } catch {
        // Ignore sessionStorage read error
      }

      setMembers(
        readStoredJson<MemberRecord[]>(STORAGE_KEYS.members, INITIAL_MEMBERS)
      );
      setOrders(
        readStoredJson<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
      );
      setRequests(
        readStoredJson<TrackingRequestRecord[]>(
          STORAGE_KEYS.requests,
          INITIAL_REQUESTS
        )
      );
      const savedStockMap = readStoredJson<Record<string, number>>(
        STORAGE_KEYS.products,
        {}
      );
      if (Object.keys(savedStockMap).length > 0) {
        setProducts(
          INITIAL_PRODUCTS.map((p) => ({
            ...p,
            stock:
              typeof savedStockMap[p.id] === 'number'
                ? savedStockMap[p.id]
                : p.stock,
          }))
        );
      }
      setHasHydrated(true);
    };

    const timer = window.setTimeout(loadAll, 0);
    window.addEventListener('storage', loadAll);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('storage', loadAll);
    };
  }, []);

  // Persist admin modifications back to localStorage
  useEffect(() => {
    if (!hasHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(members));
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
      window.localStorage.setItem(
        STORAGE_KEYS.requests,
        JSON.stringify(requests)
      );
      const stockMap: Record<string, number> = {};
      for (const prod of products) {
        stockMap[prod.id] = prod.stock;
      }
      window.localStorage.setItem(
        STORAGE_KEYS.products,
        JSON.stringify(stockMap)
      );
    } catch {
      // Ignore quota limits
    }
  }, [hasHydrated, members, orders, requests, products]);

  // Brute-force lockout timer
  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutSeconds((s) => (s > 1 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;

    if (
      username.trim() === VALID_ADMIN_USER &&
      password.trim() === VALID_ADMIN_PASS
    ) {
      setAuthError(null);
      setFailedAttempts(0);
      setIsAuthenticated(true);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'granted');
      } catch {
        // Ignore
      }
    } else {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockoutSeconds(30);
        setAuthError(
          'تعداد تلاش‌های ناموفق بیش از حد مجاز بود. سامانه به مدت ۳۰ ثانیه قفل شد.'
        );
      } else {
        setAuthError(
          `نام کاربری یا گذرواژه امنیتی نادرست است (${formatPersianCount(
            5 - nextFails
          )} تلاش باقی‌مانده).`
        );
      }
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setPassword('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const totalRevenue = useMemo(
    () => orders.reduce((sum, ord) => sum + ord.total, 0),
    [orders]
  );

  const enrichedMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members
      .map((member) => {
        const memberOrders = orders.filter(
          (ord) =>
            ord.memberId === member.id ||
            ord.customerPhone.replace(/\D/g, '') ===
              member.phone.replace(/\D/g, '')
        );
        const totalSpent = memberOrders.reduce((s, o) => s + o.total, 0);
        return {
          ...member,
          memberOrders,
          orderCount: memberOrders.length,
          totalSpent,
          latestOrder: memberOrders[0] || null,
        };
      })
      .filter((m) => {
        if (!q) return true;
        return (
          m.fullName.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q) ||
          m.address.toLowerCase().includes(q) ||
          (m.latestOrder?.trackingCode.toLowerCase().includes(q) ?? false)
        );
      });
  }, [members, orders, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((ord) => {
      const matchesStatus =
        orderStatusFilter === 'all' || ord.status === orderStatusFilter;
      const matchesSearch =
        !q ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.customerPhone.toLowerCase().includes(q) ||
        ord.customerAddress.toLowerCase().includes(q) ||
        ord.trackingCode.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderStatusFilter, searchQuery]);

  const statusBreakdown = useMemo(() => {
    const total = Math.max(orders.length, 1);
    const statuses: OrderStatus[] = [
      'pending',
      'testing',
      'shipped',
      'delivered',
    ];
    return statuses.map((st) => {
      const count = orders.filter((o) => o.status === st).length;
      return {
        status: st,
        label: ORDER_STATUS_META[st].badgeText,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [orders]);

  const inspectedMember = useMemo(
    () => enrichedMembers.find((m) => m.id === selectedMemberId) || null,
    [enrichedMembers, selectedMemberId]
  );

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const timestamp = `${new Date().toLocaleDateString(
      'fa-IR'
    )} · ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId ? { ...ord, status, updatedAt: timestamp } : ord
      )
    );
  };

  const handleUpdateRequestStatus = (
    requestId: string,
    status: TrackingRequestRecord['status']
  ) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status } : r))
    );
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((prod) =>
        prod.id === productId
          ? { ...prod, stock: Math.max(0, prod.stock + delta) }
          : prod
      )
    );
  };

  const handleAddMemberManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 3) {
      setNewMemberError('نام و نام خانوادگی کامل را وارد کنید.');
      return;
    }
    if (newPhone.replace(/\D/g, '').length < 10) {
      setNewMemberError('شماره تماس معتبر وارد کنید.');
      return;
    }
    if (newAddress.trim().length < 8) {
      setNewMemberError('آدرس پستی کامل را وارد کنید.');
      return;
    }

    const created: MemberRecord = {
      id: `mem-${Date.now()}`,
      fullName: newName.trim(),
      phone: newPhone.trim(),
      address: newAddress.trim(),
      postalCode: newPostal.trim() || undefined,
      registeredAt: new Date().toLocaleDateString('fa-IR'),
      source: 'admin',
    };
    setMembers((prev) => [created, ...prev]);
    setNewName('');
    setNewPhone('');
    setNewAddress('');
    setNewPostal('');
    setNewMemberError(null);
    setNewMemberModalOpen(false);
  };

  const handleExportMembersCsv = () => {
    const headers = [
      'نام و نام خانوادگی',
      'شماره تماس',
      'آدرس کامل',
      'کد پستی',
      'تعداد سفارش',
      'مجموع خرید (تومان)',
      'تاریخ عضویت',
    ];
    const rows = enrichedMembers.map((m) => [
      `"${m.fullName.replace(/"/g, '""')}"`,
      `"${m.phone}"`,
      `"${m.address.replace(/"/g, '""')}"`,
      `"${m.postalCode || ''}"`,
      String(m.orderCount),
      String(m.totalSpent),
      `"${m.registeredAt}"`,
    ]);
    const csv =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'pars-silicon-members.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  // SECURITY GATE SCREEN (Unauthenticated)
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#070B12] px-4 py-12 text-slate-100">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(37,99,235,0.16),transparent_45%),radial-gradient(circle_at_75%_80%,rgba(14,165,233,0.1),transparent_50%)]"
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0D131F] p-7 shadow-2xl sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/15 text-sky-400">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-base font-extrabold text-white">
                  درگاه امنیتی مدیریت پارس سیلیکون
                </h1>
                <p className="mt-0.5 text-xs text-slate-400">
                  دسترسی محرمانه ویژه مدیر سیستم
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="vault-user"
                className="block text-xs font-semibold text-slate-300"
              >
                شناسه مدیر سیستم
              </label>
              <input
                id="vault-user"
                type="text"
                dir="ltr"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 text-left font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="vault-pass"
                className="block text-xs font-semibold text-slate-300"
              >
                گذرواژه امنیتی
              </label>
              <div className="relative mt-1.5">
                <input
                  id="vault-pass"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-lg border border-slate-700 bg-slate-900/90 pr-3.5 pl-11 text-left font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'مخفی کردن رمز' : 'نمایش رمز'}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={lockoutSeconds > 0}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-400"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>
                {lockoutSeconds > 0
                  ? `سامانه قفل است (${formatPersianCount(lockoutSeconds)} ثانیه)`
                  : 'احراز هویت و ورود به پنل مدیریت'}
              </span>
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4 text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-sky-400 transition-colors"
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بازگشت به ویترین فروشگاه</span>
            </Link>
            <span className="font-mono text-[11px] text-slate-500">
              TLS · Local Audit
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN COMMAND CENTER
  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100">
      {/* Admin Top Command Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B111C]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 text-sky-400 border border-blue-500/30">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold text-white sm:text-base whitespace-nowrap">
                مرکز فرماندهی مدیریت پارس سیلیکون
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-white whitespace-nowrap"
            >
              <span>نمایش فروشگاه</span>
            </Link>

            <button
              type="button"
              onClick={() => setNewMemberModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ثبت عضو جدید</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-rose-300 hover:border-rose-500/50 hover:bg-rose-950/40 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">خروج امن</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="w-full shrink-0 lg:w-64">
          <nav
            aria-label="منوی پنل مدیریت"
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-800 bg-[#0D131F] p-2 lg:flex-col"
          >
            {(
              [
                { id: 'overview', label: 'داشبورد و تحلیل فروش', icon: BarChart3 },
                {
                  id: 'members',
                  label: `اعضا و خریداران (${formatPersianCount(members.length)})`,
                  icon: Users,
                },
                {
                  id: 'orders',
                  label: `سفارش‌ها (${formatPersianCount(orders.length)})`,
                  icon: ShoppingBag,
                },
                {
                  id: 'requests',
                  label: `درخواست‌های پیگیری (${formatPersianCount(
                    requests.length
                  )})`,
                  icon: MessageSquareText,
                },
                { id: 'inventory', label: 'موجودی انبار قطعات', icon: Boxes },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`flex h-11 items-center gap-3 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Export CSV Action Card */}
          <div className="mt-4 hidden rounded-2xl border border-slate-800 bg-[#0D131F] p-4 lg:block">
            <h2 className="text-xs font-bold text-slate-200">
              گزارش‌گیری و خروجی اکسل
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              دریافت فایل CSV کامل شامل نام، شماره تماس، آدرس و مجموع خرید همه اعضا.
            </p>
            <button
              type="button"
              onClick={handleExportMembersCsv}
              className="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-200 hover:border-blue-500 hover:text-white cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>دانلود لیست اعضا (CSV)</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <main className="min-w-0 flex-1 space-y-6">
          {/* Top 4 KPI Metric Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-5">
              <span className="text-xs font-medium text-slate-400">
                فروش تجمیعی فروشگاه
              </span>
              <p className="mt-2 text-lg font-extrabold tabular-nums text-white">
                {formatToman(totalRevenue)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-5">
              <span className="text-xs font-medium text-slate-400">
                کل اعضای ثبت‌نام‌شده
              </span>
              <p className="mt-2 text-lg font-extrabold tabular-nums text-sky-400">
                {formatPersianCount(members.length)} عضو فعال
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-5">
              <span className="text-xs font-medium text-slate-400">
                سفارش‌های در حال پردازش / ارسال
              </span>
              <p className="mt-2 text-lg font-extrabold tabular-nums text-white">
                {formatPersianCount(
                  orders.filter((o) => o.status !== 'delivered').length
                )}{' '}
                سفارش
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-5">
              <span className="text-xs font-medium text-slate-400">
                درخواست‌های پیگیری باز
              </span>
              <p className="mt-2 text-lg font-extrabold tabular-nums text-white">
                {formatPersianCount(
                  requests.filter((r) => r.status !== 'resolved').length
                )}{' '}
                پرونده
              </p>
            </div>
          </div>

          {/* OVERVIEW VIEW */}
          {activeView === 'overview' && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              {/* Order Fulfillment Pipeline Distribution */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-6 xl:col-span-5">
                <h2 className="text-sm font-bold text-white">
                  وضعیت خط پردازش سفارش‌ها
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  توزیع لحظه‌ای سفارش‌های ثبت‌شده بر اساس مرحله ارسال
                </p>

                <div className="mt-6 space-y-4">
                  {statusBreakdown.map((row) => (
                    <div key={row.status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">
                          {row.label}
                        </span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {formatPersianCount(row.count)} ({formatPersianCount(row.pct)}٪)
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: row.pct / 100 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          style={{ transformOrigin: 'right' }}
                          className="h-full w-full rounded-full bg-blue-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Latest Registered Members & Buyers Snapshot */}
              <div className="rounded-2xl border border-slate-800 bg-[#0D131F] p-6 xl:col-span-7">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      تازه‌ترین اعضا و خریداران ثبت‌شده
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      نمایش نام، شماره تماس و آدرس تحویل برای بررسی سریع
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('members')}
                    className="text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    مشاهده جدول کامل
                  </button>
                </div>

                <div className="mt-5 divide-y divide-slate-800">
                  {enrichedMembers.slice(0, 4).map((member) => (
                    <div
                      key={member.id}
                      onClick={() => {
                        setSelectedMemberId(member.id);
                        setActiveView('members');
                      }}
                      className="flex flex-col justify-between gap-2 py-3.5 transition-colors hover:bg-slate-800/30 sm:flex-row sm:items-center cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-bold text-white">
                          <span>{member.fullName}</span>
                          <span className="text-xs font-normal text-slate-400">
                            · {member.registeredAt}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1">
                          {member.address}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 sm:flex-col sm:items-end sm:gap-1">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-semibold text-sky-400"
                        >
                          {member.phone}
                        </span>
                        <span className="text-xs font-bold tabular-nums text-slate-200">
                          {member.totalSpent > 0
                            ? formatToman(member.totalSpent)
                            : 'عضو جدید'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MEMBERS & BUYERS FULL CRM VIEW */}
          {activeView === 'members' && (
            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] overflow-hidden">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-white">
                    لیست جامع اعضا و خریداران فروشگاه
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    تمامی کاربرانی که ثبت‌نام یا خرید کرده‌اند همراه با شماره تماس، آدرس پستی و سوابق مالی
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative min-w-[240px]">
                    <Search
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="جستجوی نام، موبایل یا آدرس..."
                      className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 pr-9 pl-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleExportMembersCsv}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-blue-500 cursor-pointer lg:hidden"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-right text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 text-xs font-semibold text-slate-400">
                      <th className="px-5 py-3.5">نام و نام خانوادگی</th>
                      <th className="px-4 py-3.5">شماره تماس</th>
                      <th className="px-4 py-3.5">آدرس کامل و کد پستی</th>
                      <th className="px-4 py-3.5">تعداد سفارش</th>
                      <th className="px-4 py-3.5 text-left">مجموع خرید (تومان)</th>
                      <th className="px-5 py-3.5">پروفایل خرید</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {enrichedMembers.map((member) => (
                      <tr
                        key={member.id}
                        className="transition-colors hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-white">
                            {member.fullName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">
                            <span>عضویت: {member.registeredAt}</span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span>
                              {member.orderCount > 0 ? 'خریدار فعال' : 'ثبت‌نامی'}
                            </span>
                          </div>
                        </td>
                        <td
                          dir="ltr"
                          className="px-4 py-4 align-top text-right font-mono text-xs font-semibold tabular-nums text-sky-400 whitespace-nowrap"
                        >
                          {member.phone}
                        </td>
                        <td className="max-w-xs px-4 py-4 align-top text-xs leading-relaxed text-slate-300">
                          <p>{member.address}</p>
                          {member.postalCode && (
                            <p className="mt-1 font-mono text-[11px] text-slate-500">
                              کد پستی: {member.postalCode}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 align-top text-xs tabular-nums text-slate-300 whitespace-nowrap">
                          {member.orderCount > 0
                            ? `${formatPersianCount(member.orderCount)} سفارش`
                            : 'بدون خرید'}
                        </td>
                        <td className="px-4 py-4 align-top text-left font-bold tabular-nums text-white whitespace-nowrap">
                          {member.totalSpent > 0
                            ? formatToman(member.totalSpent)
                            : '—'}
                        </td>
                        <td className="px-5 py-4 align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedMemberId(member.id)}
                            className="inline-flex h-8 items-center rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-sky-400 hover:border-blue-500 hover:text-white cursor-pointer"
                          >
                            مشاهده پرونده
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS MANAGEMENT VIEW */}
          {activeView === 'orders' && (
            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] overflow-hidden">
              <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { key: 'all', label: 'همه سفارش‌ها' },
                      { key: 'pending', label: 'در انتظار پردازش' },
                      { key: 'testing', label: 'تست سخت‌افزار' },
                      { key: 'shipped', label: 'ارسال‌شده' },
                      { key: 'delivered', label: 'تحویل داده‌شده' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.key)}
                      className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        orderStatusFilter === st.key
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="جستجوی کد رهگیری یا نام..."
                    className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 pr-9 pl-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-right text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 text-xs font-semibold text-slate-400">
                      <th className="px-5 py-3.5">کد رهگیری و مرجع</th>
                      <th className="px-4 py-3.5">خریدار و تماس</th>
                      <th className="px-4 py-3.5">آدرس و اقلام</th>
                      <th className="px-4 py-3.5 text-left">مبلغ</th>
                      <th className="px-5 py-3.5">تغییر وضعیت ارسال</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-800/40">
                        <td className="px-5 py-4 align-top whitespace-nowrap">
                          <span className="font-mono text-xs font-extrabold text-sky-400">
                            {order.trackingCode}
                          </span>
                          <div className="mt-1 font-mono text-[11px] text-slate-500">
                            مرجع: {order.paymentRef}
                          </div>
                        </td>
                        <td className="px-4 py-4 align-top whitespace-nowrap">
                          <div className="font-bold text-white">
                            {order.customerName}
                          </div>
                          <div
                            dir="ltr"
                            className="mt-0.5 text-right font-mono text-xs text-slate-400"
                          >
                            {order.customerPhone}
                          </div>
                        </td>
                        <td className="max-w-sm px-4 py-4 align-top text-xs leading-relaxed text-slate-300">
                          <p className="font-semibold text-slate-100">
                            {order.items.map((i) => i.name).join(' + ')}
                          </p>
                          <p className="mt-1 text-slate-400">
                            {order.customerAddress}
                          </p>
                        </td>
                        <td className="px-4 py-4 align-top text-left font-bold tabular-nums text-white whitespace-nowrap">
                          {formatToman(order.total)}
                        </td>
                        <td className="px-5 py-4 align-top whitespace-nowrap">
                          <select
                            aria-label={`وضعیت سفارش ${order.trackingCode}`}
                            value={order.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="h-9 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none cursor-pointer"
                          >
                            <option value="pending">در انتظار پردازش</option>
                            <option value="testing">تست سخت‌افزار</option>
                            <option value="shipped">ارسال‌شده</option>
                            <option value="delivered">تحویل داده‌شده</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TRACKING REQUESTS INBOX */}
          {activeView === 'requests' && (
            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] divide-y divide-slate-800">
              <div className="p-5">
                <h2 className="text-base font-bold text-white">
                  درخواست‌های پیگیری و پشتیبانی مشتریان
                </h2>
              </div>
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono font-bold text-sky-400">
                        {req.requestCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>سفارش {req.trackingCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-white">
                        {req.customerName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono">
                        {req.phone}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">
                      {req.subject}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {req.message}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-slate-500">
                      {req.createdAt}
                    </span>
                    <select
                      aria-label={`وضعیت درخواست ${req.requestCode}`}
                      value={req.status}
                      onChange={(e) =>
                        handleUpdateRequestStatus(
                          req.id,
                          e.target.value as TrackingRequestRecord['status']
                        )
                      }
                      className="h-9 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none cursor-pointer"
                    >
                      <option value="open">ثبت‌شده</option>
                      <option value="reviewing">در حال بررسی</option>
                      <option value="resolved">پاسخ‌داده‌شده</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* INVENTORY CONTROL VIEW */}
          {activeView === 'inventory' && (
            <div className="rounded-2xl border border-slate-800 bg-[#0D131F] overflow-hidden">
              <div className="border-b border-slate-800 p-5">
                <h2 className="text-base font-bold text-white">
                  مدیریت موجودی انبار مرکزی
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-right text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/70 text-xs font-semibold text-slate-400">
                      <th className="px-5 py-3.5">کد کالا (SKU)</th>
                      <th className="px-4 py-3.5">نام قطعه</th>
                      <th className="px-4 py-3.5">دسته</th>
                      <th className="px-4 py-3.5 text-left">قیمت واحد</th>
                      <th className="px-5 py-3.5 text-center">موجودی</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-800/40">
                        <td
                          dir="ltr"
                          className="px-5 py-3.5 text-right font-mono text-xs text-slate-400"
                        >
                          {prod.sku}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-white">
                          {prod.name}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-400">
                          {prod.categoryLabel}
                        </td>
                        <td className="px-4 py-3.5 text-left font-bold tabular-nums text-white">
                          {formatToman(prod.price)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod.id, -1)}
                              disabled={prod.stock <= 0}
                              aria-label={`کاهش موجودی ${prod.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500 cursor-pointer disabled:opacity-40"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-10 text-center font-mono text-xs font-bold tabular-nums text-sky-400">
                              {formatPersianCount(prod.stock)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod.id, 1)}
                              aria-label={`افزایش موجودی ${prod.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-blue-500 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Member Detailed Profile Modal */}
      <AnimatePresence>
        {inspectedMember && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="پرونده عضو"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#0D131F] p-6 text-slate-100"
            >
              <button
                type="button"
                onClick={() => setSelectedMemberId(null)}
                aria-label="بستن پرونده"
                className="absolute left-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="text-lg font-extrabold text-white">
                {inspectedMember.fullName}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                تاریخ عضویت: {inspectedMember.registeredAt}
              </p>

              <div className="mt-5 space-y-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span dir="ltr" className="font-mono font-semibold text-white">
                    {inspectedMember.phone}
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed text-slate-200">
                    {inspectedMember.address}
                    {inspectedMember.postalCode
                      ? ` (کد پستی: ${inspectedMember.postalCode})`
                      : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CreditCard
                    className="h-4 w-4 text-sky-400"
                    aria-hidden="true"
                  />
                  <span className="font-bold tabular-nums text-white">
                    مجموع پرداختی:{' '}
                    {inspectedMember.totalSpent > 0
                      ? formatToman(inspectedMember.totalSpent)
                      : 'هنوز خریدی ثبت نشده است'}
                  </span>
                </div>
              </div>

              <h4 className="mt-5 text-xs font-bold text-slate-300">
                سفارش‌های این عضو ({formatPersianCount(inspectedMember.orderCount)})
              </h4>

              {inspectedMember.memberOrders.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  این کاربر عضویت خود را تکمیل کرده و هنوز سفارشی ثبت نکرده است.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {inspectedMember.memberOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sky-400">
                          {ord.trackingCode}
                        </span>
                        <span className="font-bold tabular-nums text-white">
                          {formatToman(ord.total)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-slate-300">
                        {ord.items.map((i) => i.name).join(' + ')}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        وضعیت: {ORDER_STATUS_META[ord.status].badgeText} ·{' '}
                        {ord.createdAt}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Manual Member Registration Modal */}
      <AnimatePresence>
        {newMemberModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="ثبت عضو جدید"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-[#0D131F] p-6 text-slate-100"
            >
              <button
                type="button"
                onClick={() => setNewMemberModalOpen(false)}
                aria-label="بستن"
                className="absolute left-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="text-base font-extrabold text-white">
                ثبت عضو جدید در سامانه
              </h3>
              <form onSubmit={handleAddMemberManual} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    نام و نام خانوادگی *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      شماره تماس *
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="0912..."
                      className="mt-1 h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-left font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      کد پستی
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={newPostal}
                      onChange={(e) => setNewPostal(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-left font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    آدرس کامل پستی *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {newMemberError && (
                  <p className="text-xs text-rose-400">{newMemberError}</p>
                )}

                <button
                  type="submit"
                  className="h-10 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-500 cursor-pointer"
                >
                  ذخیره عضو
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
