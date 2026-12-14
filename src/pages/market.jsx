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
        console.error("داده ای یافت نشد", error);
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
      <div className="w-full h-screem text-4xl text-center">
        <p>در حال بارگذاری قیمت بازار</p>
      </div>
    );
  }
  return (
    <>
      <div className="flex gap-8 items-center justify-center mx-6 mt-8">
        <button
          onClick={() => setCurrentTabs("coin")}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            currentTabs === "coin"
              ? "bg-primary text-main"
              : "bg-app text-main hover:bg-primary-hover"
          }`}
        >
          نرخ معامله سکه
        </button>
        <button
          onClick={() => setCurrentTabs("crypto")}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            currentTabs === "crypto"
              ? "bg-primary text-main"
              : "bg-app text-main hover:bg-primary-hover"
          }`}
        >
          نرخ ارز دیجیتال
        </button>
        <button
          onClick={() => setCurrentTabs("currency")}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            currentTabs === "currency"
              ? "bg-primary text-main"
              : "bg-app text-main hover:bg-primary-hover"
          }`}
        >
          نرخ ارز
        </button>
      </div>
      <div>
        {currentDataTabs
          .filter(
            (item) => item.name_fa && /[\u0600-\u06FF]/.test(item.name_fa),
          )
          .map((item) => (
            <div
              key={item.symbol}
              className="bg-card border border-line hover:border-primary/40 rounded-2xl p-4 flex items-center justify-between transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
            >
              {/* نام و نماد */}
              <div className="flex flex-col gap-1 text-right">
                <span className="font-bold text-main text-sm md:text-base leading-snug">
                  {item.name_fa}
                </span>
                <span className="text-[11px] font-mono tracking-wider text-dim uppercase">
                  {item.symbol}
                </span>
              </div>

              {/* قیمت و دکمه معامله */}
              <div className="flex items-center gap-4">
                {/* قیمت */}
                <div className="flex flex-col items-end">
                  <span className="font-extrabold text-main text-base tracking-tight font-mono">
                    {Number(item.price).toLocaleString("fa")}
                  </span>
                  <span className="text-[11px] text-dim">تومان</span>
                </div>

                {/* دکمه معامله سبک صرافی */}
                <Link
                  to={`/market/${item.symbol}`}
                  className="flex items-center gap-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-black px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-sm"
                >
                  <span>معامله</span>
                  <ArrowLeft size={14} className="stroke-[2.5]" />
                </Link>
              </div>
            </div>
          ))}
      </div>
    </>
  );
}
