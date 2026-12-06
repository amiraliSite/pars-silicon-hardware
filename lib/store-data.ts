'use client';

import type { StaticImageData } from 'next/image';

// 4 Unique Widescreen 16:9 Images Exclusively for Hero Wavy Slider
import heroSapphireImg from '@/src/assets/images/hero_sapphire_workstation_1796550413533.jpg';
import heroDualGpuImg from '@/src/assets/images/hero_dual_gpu_compute_1796550413981.jpg';
import heroBenchImg from '@/src/assets/images/hero_engineering_bench_1796550414230.jpg';
import heroServerArrayImg from '@/src/assets/images/hero_nvme_server_array_1796550414644.jpg';

// 8 Unique 4:3 Images Exclusively for Product Catalog Cards (Zero Duplication)
import prodGpuImg from '@/src/assets/images/pc_gpu_flagship_1796539307749.jpg';
import prodCpuImg from '@/src/assets/images/pc_cpu_processor_1796539308162.jpg';
import prodMotherboardImg from '@/src/assets/images/pc_motherboard_pro_1796539310119.jpg';
import prodRamNvmeImg from '@/src/assets/images/pc_ram_nvme_kit_1796539309083.jpg';
import prodCoolingPsuImg from '@/src/assets/images/pc_cooling_psu_chassis_1796539309747.jpg';
import prodWorkstationImg from '@/src/assets/images/pc_hero_workstation_1796539307660.jpg';
import prodDisplayImg from '@/src/assets/images/prod_studio_display_4k_1796550414272.jpg';
import prodChassisImg from '@/src/assets/images/prod_modular_chassis_pro_1796550415285.jpg';

export type ProductCategory =
  | 'gpu'
  | 'cpu'
  | 'motherboard'
  | 'memory'
  | 'cooling'
  | 'workstation'
  | 'display';

export interface HardwareProduct {
  id: string;
  sku: string;
  name: string;
  englishName: string;
  category: ProductCategory;
  categoryLabel: string;
  brand: string;
  price: number;
  stock: number;
  warranty: string;
  summary: string;
  specs: string[];
  detailedSpecs: { label: string; value: string }[];
  image: StaticImageData;
  featured: boolean;
}

export interface HeroWaveSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  highlightSpec: string;
  targetCategory: ProductCategory | 'all';
  ctaLabel: string;
  image: StaticImageData;
}

export type OrderStatus = 'pending' | 'testing' | 'shipped' | 'delivered';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface MemberRecord {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  postalCode?: string;
  email?: string;
  registeredAt: string;
  source: 'checkout' | 'signup' | 'admin';
}

export interface OrderRecord {
  id: string;
  trackingCode: string;
  paymentRef: string;
  cardMasked: string;
  memberId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingRequestRecord {
  id: string;
  requestCode: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  subject: string;
  message: string;
  status: 'open' | 'reviewing' | 'resolved';
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ProductCategory | 'all', string> = {
  all: 'همه قطعات',
  gpu: 'کارت گرافیک',
  cpu: 'پردازنده',
  motherboard: 'مادربرد',
  memory: 'رم و حافظه',
  cooling: 'پاور و کولینگ',
  workstation: 'کیس و ورک‌استیشن',
  display: 'مانیتور مرجع',
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; stepIndex: number; badgeText: string; colorClass: string }
> = {
  pending: {
    label: 'تأیید پرداخت و ثبت سفارش',
    stepIndex: 0,
    badgeText: 'در انتظار پردازش',
    colorClass: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  testing: {
    label: 'تست سلامت فنی و پلمپ ضدضربه',
    stepIndex: 1,
    badgeText: 'تست سخت‌افزار',
    colorClass: 'text-cyan-700 bg-cyan-50 border-cyan-200',
  },
  shipped: {
    label: 'تحویل به ناوگان ارسال سریع',
    stepIndex: 2,
    badgeText: 'ارسال‌شده',
    colorClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  delivered: {
    label: 'تحویل نهایی به خریدار',
    stepIndex: 3,
    badgeText: 'تحویل داده‌شده',
    colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
};

export const HERO_WAVE_SLIDES: HeroWaveSlide[] = [
  {
    id: 'slide-sapphire-rig',
    kicker: 'نسل جدید ورک‌استیشن‌های پردازشی و هوش مصنوعی',
    title: 'قدرت محاسباتی بی‌وقفه در کالبد آلومینیوم و لوپ مایع',
    subtitle:
      'طراحی و اسمبل اختصاصی با مدار خنک‌کننده مایع دوبل، تست استرس ۲۴ ساعته و ارسال مستقیم با گارانتی تعویض شرکتی.',
    highlightSpec: 'Sapphire Liquid Loop · Dual Xeon / Core i9 · PCIe 5.0',
    targetCategory: 'workstation',
    ctaLabel: 'مشاهده ورک‌استیشن‌ها',
    image: heroSapphireImg,
  },
  {
    id: 'slide-dual-gpu',
    kicker: 'پیکربندی دوگانه کارت‌های گرافیک رندر و AI',
    title: 'رندرینگ هم‌زمان سه‌بعدی با راندمان حرارتی کنترل‌شده',
    subtitle:
      'کارت‌های پرچمدار سری استودیو با تهویه کانال مستقیم و پشتیبانی کامل از پردازش موازی CUDA و مدل‌های زبانی.',
    highlightSpec: 'Dual 24GB VRAM · Blower Cooling · ATX 3.1 Titanium Power',
    targetCategory: 'gpu',
    ctaLabel: 'خرید کارت گرافیک',
    image: heroDualGpuImg,
  },
  {
    id: 'slide-engineering-bench',
    kicker: 'تضمین اصالت، اسمبل مهندسی و تست آزمایشگاهی',
    title: 'هر قطعه پیش از ارسال زیر بار واقعی محک می‌خورد',
    subtitle:
      'مونتاژ در کارگاه آنتی‌استاتیک با خمیر حرارتی فلزی، مدیریت کابل دقیق و ثبت گزارش پایداری حرارتی.',
    highlightSpec: 'ESD Safe Assembly · Thermal Telemetry Report · Official Invoice',
    targetCategory: 'motherboard',
    ctaLabel: 'بررسی مادربردها',
    image: heroBenchImg,
  },
  {
    id: 'slide-nvme-array',
    kicker: 'زیرساخت ذخیره‌سازی فوق‌سریع NVMe Gen5',
    title: 'انتقال داده ۱۲ گیگابایت بر ثانیه برای استودیوها و سرورها',
    subtitle:
      'ماژول‌های حافظه و اس‌اس‌دی رده اینترپرایز با هیت‌سینک‌های آلیاژی و پایداری تضمینی در پردازش‌های مداوم.',
    highlightSpec: 'PCIe Gen5 x4 · 12,400 MB/s · ECC DDR5 Ready',
    targetCategory: 'memory',
    ctaLabel: 'انتخاب رم و حافظه',
    image: heroServerArrayImg,
  },
];

export const INITIAL_PRODUCTS: HardwareProduct[] = [
  {
    id: 'prod-gpu-titan',
    sku: 'PS-GPU-9000',
    name: 'کارت گرافیک تیتان پرو WX-9000 نسخه ۲۴ گیگابایت',
    englishName: 'Titan Pro WX-9000 24GB GDDR7',
    category: 'gpu',
    categoryLabel: 'کارت گرافیک',
    brand: 'NVIDIA Partner',
    price: 118500000,
    stock: 6,
    warranty: 'گارانتی ۳۶ ماهه آواژنگ',
    summary:
      'معماری سه‌فنه با شاسی فلزی CNC و هیت‌پایپ‌های یکپارچه برای رندرینگ و گیمینگ 4K.',
    specs: ['24GB GDDR7', '384-Bit Bus', 'PCIe 5.0 x16'],
    detailedSpecs: [
      { label: 'حافظه گرافیکی', value: '24GB GDDR7 ECC' },
      { label: 'رابط گذرگاه', value: 'PCI Express 5.0 x16' },
      { label: 'توان مصرفی پیشنهادی', value: 'پاور حداقل 850W ATX 3.1' },
      { label: 'خروجی تصویر', value: '3x DisplayPort 2.1 · 1x HDMI 2.1a' },
    ],
    image: prodGpuImg,
    featured: true,
  },
  {
    id: 'prod-cpu-i9',
    sku: 'PS-CPU-14900K',
    name: 'پردازنده اینتل Core i9-14900K باکس اصلی',
    englishName: 'Intel Core i9-14900K 24-Core',
    category: 'cpu',
    categoryLabel: 'پردازنده',
    brand: 'Intel',
    price: 38900000,
    stock: 14,
    warranty: 'گارانتی ۲۴ ماهه الماس',
    summary:
      '۲۴ هسته پردازشی (۸ هسته عملکرد + ۱۶ هسته بهره‌وری) با فرکانس بوست تا ۶.۰ گیگاهرتز.',
    specs: ['24 Cores / 32 Threads', 'Up to 6.0 GHz', 'LGA 1700'],
    detailedSpecs: [
      { label: 'تعداد هسته و رشته', value: '24 هسته / 32 رشته پردازشی' },
      { label: 'حافظه نهان (Cache)', value: '36MB Intel Smart Cache' },
      { label: 'سوکت پشتیبانی‌شده', value: 'LGA 1700 (چیپست Z790 / B760)' },
      { label: 'پشتیبانی حافظه', value: 'DDR5-5600 / DDR4-3200 Dual Channel' },
    ],
    image: prodCpuImg,
    featured: true,
  },
  {
    id: 'prod-mb-ws',
    sku: 'PS-MB-Z790WS',
    name: 'مادربرد حرفه‌ای ایسوس Pro WS Z790-ACE',
    englishName: 'ASUS Pro WS Z790-ACE ATX',
    category: 'motherboard',
    categoryLabel: 'مادربرد',
    brand: 'ASUS Workstation',
    price: 42400000,
    stock: 8,
    warranty: 'گارانتی ۳۶ ماهه حامی',
    summary:
      'طراحی شده برای پایداری ۲۴/۷ با هیت‌سینک‌های میلی‌شده و پشتیبانی دوگانه PCIe 5.0.',
    specs: ['ATX Workstation', 'Dual PCIe 5.0', '10Gb + 2.5Gb LAN'],
    detailedSpecs: [
      { label: 'فرم فاکتور', value: 'ATX استاندارد صنعتی' },
      { label: 'مدار تغذیه VRM', value: '20+1+2 فاز ۹۰ آمپری' },
      { label: 'اسلات‌های ذخیره‌سازی', value: '4x M.2 NVMe (پشتیبانی Gen5)' },
      { label: 'شبکه و ارتباطات', value: 'Marvell 10Gb Ethernet + Wi-Fi 7' },
    ],
    image: prodMotherboardImg,
    featured: true,
  },
  {
    id: 'prod-ram-nvme',
    sku: 'PS-MEM-KIT64',
    name: 'پکیج رم جی‌اسکیل Trident Z5 ۶۴ گیگ + اس‌اس‌دی ۲ ترابایت Gen5',
    englishName: 'Trident Z5 64GB DDR5 + Crucial T700 2TB',
    category: 'memory',
    categoryLabel: 'رم و حافظه',
    brand: 'G.Skill · Crucial',
    price: 27600000,
    stock: 11,
    warranty: 'گارانتی مادام‌العمر آواژنگ',
    summary:
      'ترکیب دو ماژول ۳۲ گیگابایتی DDR5 فرکانس ۶۴۰۰ با اس‌اس‌دی فوق‌سریع ۱۲۴۰۰ مگابایت بر ثانیه.',
    specs: ['64GB DDR5-6400 CL32', '2TB NVMe Gen5', '12,400 MB/s Read'],
    detailedSpecs: [
      { label: 'ظرفیت حافظه رم', value: '64GB (2 × 32GB Dual Channel)' },
      { label: 'تایمینگ و فرکانس', value: '6400 MT/s · CL32-39-39-102' },
      { label: 'سرعت خواندن SSD', value: '12,400 مگابایت بر ثانیه' },
      { label: 'خنک‌سازی SSD', value: 'هیت‌سینک ترکیبی آلومینیوم و مس' },
    ],
    image: prodRamNvmeImg,
    featured: true,
  },
  {
    id: 'prod-cool-psu',
    sku: 'PS-PWR-1200P',
    name: 'ست پاور کورسیر HX1200i پلاتینیوم + واترکولینگ ۳۶۰ ال‌سی‌دی',
    englishName: 'Corsair 1200W Platinum ATX 3.1 + 360mm AIO',
    category: 'cooling',
    categoryLabel: 'پاور و کولینگ',
    brand: 'Corsair',
    price: 31200000,
    stock: 9,
    warranty: 'گارانتی ۶۰ ماهه تخت‌جمشید',
    summary:
      'تأمین توان کاملاً ماژولار با استاندارد ATX 3.1 همراه با خنک‌کننده مایع نمایشگر دیجیتال دما.',
    specs: ['1200W 80+ Platinum', 'ATX 3.1 PCIe 5.1', '360mm IPS Pump'],
    detailedSpecs: [
      { label: 'توان خروجی واقعی', value: '1200 وات مداوم با راندمان ۹۲٪' },
      { label: 'کابل گرافیک', value: '12V-2x6 بومی ۶۰۰ وات' },
      { label: 'رادیاتور خنک‌کننده', value: '360 میلی‌متر آلومینیومی با ۳ فن مگنتی' },
      { label: 'پایش لحظه‌ای', value: 'صفحه نمایشگر LCD دمای مایع و RPM' },
    ],
    image: prodCoolingPsuImg,
    featured: true,
  },
  {
    id: 'prod-ws-monolith',
    sku: 'PS-WS-AETHEL',
    name: 'کیس اسمبل‌شده مهندسی Aethelred Studio Edition',
    englishName: 'Pars Silicon Studio Workstation Rig',
    category: 'workstation',
    categoryLabel: 'کیس و ورک‌استیشن',
    brand: 'Pars Silicon Custom',
    price: 245000000,
    stock: 3,
    warranty: 'گارانتی ۳۶ ماهه یکپارچه + سرویس در محل',
    summary:
      'ایستگاه کاری کامل با بدنه آلومینیوم برس‌خورده، لوپ مایع کاستوم و مدیریت کابل تخصصی.',
    specs: ['Core i9 + 24GB GPU', '64GB DDR5 · 4TB NVMe', 'Custom Liquid Loop'],
    detailedSpecs: [
      { label: 'شاسی و متریال', value: 'آلومینیوم آنودایز ۵ میلی‌متری + شیشه سکوریت' },
      { label: 'سیستم کولینگ', value: 'مدار مایع دوگانه با رادیاتور دوقلو ۳۶۰' },
      { label: 'تست کنترل کیفیت', value: '۲۴ ساعت تست استرس Prime95 و FurMark' },
      { label: 'تحویل و نصب', value: 'بسته‌بندی صندوق چوبی ضدضربه + ارسال VIP' },
    ],
    image: prodWorkstationImg,
    featured: true,
  },
  {
    id: 'prod-display-oled32',
    sku: 'PS-MON-32OLED',
    name: 'مانیتور مرجع ۴کی OLED ۳۲ اینچ سری Reflex Pro',
    englishName: 'Reflex 32 Pro 4K QD-OLED Reference',
    category: 'display',
    categoryLabel: 'مانیتور مرجع',
    brand: 'Reflex Studio',
    price: 68400000,
    stock: 5,
    warranty: 'گارانتی ۲۴ ماهه تعویض پیکسل',
    summary:
      'پنل مرجع کالیبره‌شده کارخانه‌ای با پوشش ۹۹.۸ درصدی فضای رنگی DCI-P3 و پایه آلومینیومی.',
    specs: ['32" 4K 240Hz OLED', '99.8% DCI-P3', 'USB-C 96W PD'],
    detailedSpecs: [
      { label: 'رزولوشن و نرخ نوسازی', value: '3840 × 2160 پیکسل · 240 هرتز' },
      { label: 'دقت رنگ کالیبراسیون', value: 'Delta E < 0.8 گواهی Pantone' },
      { label: 'درگاه‌های تصویر', value: 'DisplayPort 2.1 · HDMI 2.1 · USB-C 96W' },
      { label: 'پایه ارگونومیک', value: 'تنظیم ارتفاع، چرخش محوری و VESA' },
    ],
    image: prodDisplayImg,
    featured: true,
  },
  {
    id: 'prod-case-titanium',
    sku: 'PS-CASE-PROAIR',
    name: 'کیس فول‌تاور آلومینیومی AirFlow Pro Graphite',
    englishName: 'AirFlow Pro Perforated Full-Tower',
    category: 'workstation',
    categoryLabel: 'کیس و ورک‌استیشن',
    brand: 'Pars Silicon Chassis',
    price: 14800000,
    stock: 16,
    warranty: 'گارانتی ۲۴ ماهه پارس سیلیکون',
    summary:
      'بدنه تمام‌مشبک آلومینیومی با شیشه دودی سکوریت و پشتیبانی هم‌زمان از دو رادیاتور ۴۲۰ میلی‌متری.',
    specs: ['Full-Tower E-ATX', '420mm Dual Rad', 'USB 3.2 Gen2x2'],
    detailedSpecs: [
      { label: 'پشتیبانی مادربرد', value: 'SSI-EEB / E-ATX / ATX / mATX' },
      { label: 'فضای کارت گرافیک', value: 'تا طول ۴۴۵ میلی‌متر افقی و عمودی' },
      { label: 'فیلترهای گردوغبار', value: 'مگنتی جلو، سقف و کف با جریان بالا' },
      { label: 'پنل ورودی جلو', value: '2x USB-C 20Gbps · 2x USB-A 3.2' },
    ],
    image: prodChassisImg,
    featured: true,
  },
];

export const INITIAL_MEMBERS: MemberRecord[] = [
  {
    id: 'mem-101',
    fullName: 'امیرحسین رضایی',
    phone: '09123489210',
    address: 'تهران، سعادت‌آباد، بلوار دریا، خیابان مطهری شمالی، پلاک ۲۴، واحد ۸',
    postalCode: '1998834112',
    email: 'amir.rezaei@studio-arch.ir',
    registeredAt: '۱۴۰۳/۰۹/۱۱',
    source: 'checkout',
  },
  {
    id: 'mem-102',
    fullName: 'سارا محمدی‌پور',
    phone: '09357120488',
    address: 'اصفهان، خیابان چهارباغ بالا، مجتمع تجاری اداری کوثر، طبقه ۴، واحد ۱۲',
    postalCode: '8163645120',
    email: 'sara.mohammadi@cgilabs.ir',
    registeredAt: '۱۴۰۳/۰۹/۱۲',
    source: 'checkout',
  },
  {
    id: 'mem-103',
    fullName: 'کیانوش فرهادی',
    phone: '09198224501',
    address: 'شیراز، معالی‌آباد، خیابان دوستان، ساختمان پارسه، پلاک ۱۵',
    postalCode: '7187719344',
    registeredAt: '۱۴۰۳/۰۹/۱۳',
    source: 'signup',
  },
  {
    id: 'mem-104',
    fullName: 'مهسا کریمی',
    phone: '09127603391',
    address: 'تهران، جردن، خیابان ناهید شرقی، پلاک ۱۸، شرکت مهندسی رادین',
    postalCode: '1915734890',
    email: 'm.karimi@radin-eng.ir',
    registeredAt: '۱۴۰۳/۰۹/۱۴',
    source: 'checkout',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ord-1042',
    trackingCode: 'PS-1042',
    paymentRef: '8942105573',
    cardMasked: '6037-9918-••••-4412',
    memberId: 'mem-101',
    customerName: 'امیرحسین رضایی',
    customerPhone: '09123489210',
    customerAddress:
      'تهران، سعادت‌آباد، بلوار دریا، خیابان مطهری شمالی، پلاک ۲۴، واحد ۸',
    items: [
      {
        productId: 'prod-gpu-titan',
        name: 'کارت گرافیک تیتان پرو WX-9000 نسخه ۲۴ گیگابایت',
        quantity: 1,
        unitPrice: 118500000,
      },
      {
        productId: 'prod-ram-nvme',
        name: 'پکیج رم جی‌اسکیل Trident Z5 ۶۴ گیگ + اس‌اس‌دی ۲ ترابایت Gen5',
        quantity: 1,
        unitPrice: 27600000,
      },
    ],
    subtotal: 146100000,
    shippingFee: 0,
    total: 146100000,
    status: 'shipped',
    createdAt: '۱۴۰۳/۰۹/۱۱ · ۱۴:۲۰',
    updatedAt: '۱۴۰۳/۰۹/۱۲ · ۱۰:۰۵',
  },
  {
    id: 'ord-1043',
    trackingCode: 'PS-1043',
    paymentRef: '7741290041',
    cardMasked: '6104-3379-••••-9801',
    memberId: 'mem-102',
    customerName: 'سارا محمدی‌پور',
    customerPhone: '09357120488',
    customerAddress:
      'اصفهان، خیابان چهارباغ بالا، مجتمع تجاری اداری کوثر، طبقه ۴، واحد ۱۲',
    items: [
      {
        productId: 'prod-cpu-i9',
        name: 'پردازنده اینتل Core i9-14900K باکس اصلی',
        quantity: 1,
        unitPrice: 38900000,
      },
      {
        productId: 'prod-mb-ws',
        name: 'مادربرد حرفه‌ای ایسوس Pro WS Z790-ACE',
        quantity: 1,
        unitPrice: 42400000,
      },
    ],
    subtotal: 81300000,
    shippingFee: 0,
    total: 81300000,
    status: 'testing',
    createdAt: '۱۴۰۳/۰۹/۱۲ · ۱۷:۴۵',
    updatedAt: '۱۴۰۳/۰۹/۱۳ · ۰۹:۳۰',
  },
  {
    id: 'ord-1044',
    trackingCode: 'PS-1044',
    paymentRef: '5519834128',
    cardMasked: '6219-8610-••••-3015',
    memberId: 'mem-104',
    customerName: 'مهسا کریمی',
    customerPhone: '09127603391',
    customerAddress:
      'تهران، جردن، خیابان ناهید شرقی، پلاک ۱۸، شرکت مهندسی رادین',
    items: [
      {
        productId: 'prod-cool-psu',
        name: 'ست پاور کورسیر HX1200i پلاتینیوم + واترکولینگ ۳۶۰ ال‌سی‌دی',
        quantity: 1,
        unitPrice: 31200000,
      },
    ],
    subtotal: 31200000,
    shippingFee: 0,
    total: 31200000,
    status: 'delivered',
    createdAt: '۱۴۰۳/۰۹/۱۰ · ۱۱:۱۰',
    updatedAt: '۱۴۰۳/۰۹/۱۱ · ۱۶:۱۵',
  },
];

export const INITIAL_REQUESTS: TrackingRequestRecord[] = [
  {
    id: 'req-201',
    requestCode: 'REQ-201',
    trackingCode: 'PS-1042',
    customerName: 'امیرحسین رضایی',
    phone: '09123489210',
    subject: 'هماهنگی ساعت تحویل پیک VIP',
    message:
      'لطفاً مرسوله بین ساعت ۱۵ تا ۱۸ به واحد ۸ تحویل داده شود. فاکتور رسمی شرکتی نیز همراه بسته ارسال گردد.',
    status: 'reviewing',
    createdAt: '۱۴۰۳/۰۹/۱۲ · ۱۱:۳۰',
  },
  {
    id: 'req-202',
    requestCode: 'REQ-202',
    trackingCode: 'PS-1043',
    customerName: 'سارا محمدی‌پور',
    phone: '09357120488',
    subject: 'به‌روزرسانی بایوس مادربرد پیش از ارسال',
    message:
      'در صورت امکان پیش از ارسال، آخرین نسخه بایوس مادربرد Z790 برای پردازنده نسل ۱۴ آپدیت و تست شود.',
    status: 'resolved',
    createdAt: '۱۴۰۳/۰۹/۱۳ · ۰۹:۵۰',
  },
];

export function formatToman(amount: number): string {
  return `${new Intl.NumberFormat('fa-IR').format(amount)} تومان`;
}

export function formatPersianCount(num: number): string {
  return new Intl.NumberFormat('fa-IR').format(num);
}

export const STORAGE_KEYS = {
  products: 'pars_silicon_products_v1',
  members: 'pars_silicon_members_v1',
  orders: 'pars_silicon_orders_v1',
  requests: 'pars_silicon_requests_v1',
  cart: 'pars_silicon_cart_v1',
};
