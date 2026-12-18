import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import MarketApi from "../api/marketApi";

export default function Market() {
  const [categories, setCategories] = useState(null);
  const [currentTabs, setCurrentTabs] = useState("coin");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getFetchData = async () => {
      try {
        setLoading(true);
        const res = await MarketApi();
        if (res && res.data && res.data.categories) {
          setCategories(res.data.categories);
        }
      } catch (error) {
        console.error("داده‌ای یافت نشد", error);
      } finally {
        setLoading(false);
      }
    };
    getFetchData();
  }, []);

  const currentDataTabs =
    categories && categories[currentTabs] ? categories[currentTabs] : [];

  if (loading || !categories) {
    return (
      <div className="w-full min-h-[50vh] flex items-center justify-center text-base sm:text-xl text-main">
        <p>در حال بارگذاری قیمت بازار...</p>
      </div>
    );
  }

  return (
    <div className="w-full pb-10">
      {/* دکمه‌های تب‌ها - متناسب با عرض صفحه */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 px-3 mt-6">
        <button
          type="button"
          onClick={() => setCurrentTabs("coin")}
          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
            currentTabs === "coin"
              ? "bg-primary text-main shadow-sm"
              : "bg-app text-dim hover:text-main"
          }`}
        >
          نرخ معامله سکه
        </button>

        <button
          type="button"
          onClick={() => setCurrentTabs("crypto")}
          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
            currentTabs === "crypto"
              ? "bg-primary text-main shadow-sm"
              : "bg-app text-dim hover:text-main"
          }`}
        >
          نرخ ارز دیجیتال
        </button>

        <button
          type="button"
          onClick={() => setCurrentTabs("currency")}
          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer ${
            currentTabs === "currency"
              ? "bg-primary text-main shadow-sm"
              : "bg-app text-dim hover:text-main"
          }`}
        >
          نرخ ارز
        </button>
      </div>

      {/* لیست کارت‌های قیمت با کانتینر محدودکننده */}
      <div className="max-w-xl mx-auto px-3 sm:px-4 py-4 space-y-3">
        {currentDataTabs
          .filter(
            (item) => item.name_fa && /[\u0600-\u06FF]/.test(item.name_fa)
          )
          .map((item) => (
            <div
              key={item.symbol}
              className="bg-card border border-line hover:border-primary/40 rounded-2xl p-3 sm:p-4 flex items-center justify-between transition-all duration-200 hover:shadow-md"
            >
              {/* نام و نماد */}
              <div className="flex flex-col gap-0.5 text-right min-w-0 pr-1">
                <span className="font-bold text-main text-xs sm:text-sm leading-snug truncate">
                  {item.name_fa}
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-dim uppercase">
                  {item.symbol}
                </span>
              </div>

              {/* قیمت و دکمه معامله */}
              <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                {/* قیمت */}
                <div className="flex flex-col items-end">
                  <span className="font-extrabold text-main text-sm sm:text-base font-mono">
                    {Number(item.price).toLocaleString("fa")}
                  </span>
                  <span className="text-[10px] text-dim">تومان</span>
                </div>

                {/* دکمه معامله */}
                <Link
                  to={`/market/${item.symbol}`}
                  className="flex items-center gap-1 bg-primary/10 hover:bg-primary text-primary hover:text-black px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm"
                >
                  <span>معامله</span>
                  <ArrowLeft size={13} className="stroke-[2.5]" />
                </Link>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
