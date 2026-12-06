'use client';

export default function StoreFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[#070B12] pb-16 text-slate-300 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <h2 className="text-lg font-extrabold text-white">پارس سیلیکون</h2>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              مرجع تخصصی تأمین قطعات اصلی کامپیوتر، تجهیزات ورک‌استیشن و اسمبل مهندسی با تضمین اصالت و پشتیبانی فنی تمام‌وقت.
            </p>
          </div>

          <div className="space-y-2 text-sm md:col-span-3">
            <h3 className="font-bold text-white">دسترسی سریع</h3>
            <ul className="space-y-2 text-slate-400">
              <li>
                <a href="#showcase" className="hover:text-sky-400 transition-colors">
                  ویترین پرچمدار
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-sky-400 transition-colors">
                  کاتالوگ قطعات
                </a>
              </li>
              <li>
                <a href="#tracking" className="hover:text-sky-400 transition-colors">
                  پیگیری سفارش
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm md:col-span-4">
            <h3 className="font-bold text-white">دفتر مرکزی و واحد تست سخت‌افزار</h3>
            <p className="leading-relaxed text-slate-400">
              تهران، میدان ونک، مجتمع فناوری پارس، طبقه سوم، واحد ۳۰۴
            </p>
            <p dir="ltr" className="text-right font-mono text-xs text-slate-400">
              021-88402910 · support@pars-silicon.ir
            </p>
            <p className="text-xs text-slate-500">
              ساعات پاسخگویی: شنبه تا چهارشنبه ۹ تا ۱۹ · پنج‌شنبه‌ها ۹ تا ۱۴
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/90 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© ۱۴۰۳ پارس سیلیکون — تمامی حقوق محفوظ است.</p>
          <p>پرداخت در نسخه نمایشی از طریق شبیه‌ساز درگاه شاپرک انجام می‌شود.</p>
        </div>
      </div>
    </footer>
  );
}
