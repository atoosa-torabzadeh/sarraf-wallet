import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import MarketApi from "../api/marketApi";
import BuyCurrency from "../components/buyCurrencyForm";

export default function CurrencyDetail() {
  const { currency } = useParams();
  const [currentCurrency, setCurrentCurrency] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    const getCurrencyDetail = async () => {
      try {
        setLoading(true);
        const detailCurrency = await MarketApi();
        const allItems = Object.values(detailCurrency.data.categories).flat();

        const target = allItems.find((item) => item.symbol === currency);

        console.log("آیتم پیدا شده:", target);

        setCurrentCurrency(target);
      } catch (error) {
        console.error("پیغام خطا", error);
      } finally {
        setLoading(false);
      }
    };
    getCurrencyDetail();
  }, [currency]);
  if (loading) {
    return (
      <div className="p-6 text-center text-main">
        در حال بارگذاری اطلاعات...
      </div>
    );
  }

  if (!currentCurrency) {
    return (
      <div className="p-6 text-center text-red-500">ارز مورد نظر پیدا نشد!</div>
    );
  }

  return (
    <>
      <div className="flex flex-col items-end gap-2 my-4">
        {/* دکمه یا بخش خروج از حساب */}

        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card hover:opacity-80 transition cursor-pointer text-sm"
        >
          <ArrowRight size={16} />
          <span>بازگشت به بازار ارز</span>
        </button>
      </div>

      <div className="p-6 text-main max-w-xl mx-auto space-y-4">
        {/* عنوان و نماد */}
        <div className="flex justify-between items-center border-b border-border pb-4">
          <div>
            <h1 className="text-2xl font-bold">{currentCurrency.name_fa}</h1>
            <span className="text-sm opacity-70">
              {currentCurrency.name_en}
            </span>
          </div>
          <span className="px-3 py-1 bg-card border border-border rounded text-sm font-mono">
            {currentCurrency.symbol}
          </span>
        </div>

        {/* قیمت لحظه‌ای */}
        <div className="p-4 bg-card shadow-main shadow-2xl rounded-lg flex justify-between items-center">
          <span>قیمت فعلی:</span>
          <span className="text-xl font-bold">
            {Number(currentCurrency.price).toLocaleString("fa-IR")}{" "}
            {currentCurrency.currency}
          </span>
        </div>
      </div>
      <div className="mx-8 my-6 grid grid-cols-2 gap-5">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm opacity-70">بالاترین قیمت</span>
            <div className="rounded-xl border border-border p-2">
              <TrendingUp size={20} />
            </div>
          </div>

          <p className="text-lg font-bold">
            {currentCurrency.high != null
              ? Number(currentCurrency.high).toLocaleString("fa-IR")
              : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm  opacity-70">پایین‌ترین قیمت</span>
            <div className="rounded-xl border border-border p-2">
              <TrendingDown size={20} />
            </div>
          </div>

          <p className="text-lg font-bold">
            {currentCurrency.low != null
              ? Number(currentCurrency.low).toLocaleString("fa-IR")
              : "—"}
          </p>
        </div>
      </div>
      <BuyCurrency currentCurrency={currentCurrency}/>
    </>
  );
}
