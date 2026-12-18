import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TrendingUp, TrendingDown, ArrowRight, Coins } from "lucide-react";
import MarketApi from "../api/marketApi";
import BuyCurrency from "../components/buyCurrencyForm";
import SellCurrencyForm from "../components/SellCurrencyForm";
import { WalletContext } from "../Contexes/WalletContext";

export default function CurrencyDetail() {
  const { currency } = useParams();
  const [currentCurrency, setCurrentCurrency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tradeTab, setTradeTab] = useState("buy");
  const navigate = useNavigate();

  // ۱. اتصال به کانتکست کیف پول و خواندن موجودی ارز فعلی
  const { state } = useContext(WalletContext);
  const userBalance = Number(state.balances?.[currency]) || 0;

  useEffect(() => {
    const getCurrencyDetail = async () => {
      try {
        setLoading(true);
        const detailCurrency = await MarketApi();
        const allItems = Object.values(detailCurrency.data.categories).flat();

        const target = allItems.find((item) => item.symbol === currency);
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
      <div className="p-6 text-center text-main text-sm sm:text-base">
        در حال بارگذاری اطلاعات...
      </div>
    );
  }

  if (!currentCurrency) {
    return (
      <div className="p-6 text-center text-red-500 text-sm sm:text-base">
        ارز مورد نظر پیدا نشد!
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto px-4 sm:px-6 pb-10">
      {/* دکمه بازگشت */}
      <div className="flex justify-end my-3 sm:my-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:opacity-80 transition cursor-pointer text-xs sm:text-sm text-main"
        >
          <ArrowRight size={16} />
          <span>بازگشت به بازار ارز</span>
        </button>
      </div>

      {/* اطلاعات اصلی ارز */}
      <div className="space-y-3 sm:space-y-4">
        {/* عنوان و نماد */}
        <div className="flex justify-between items-center border-b border-border pb-3 sm:pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-main">
              {currentCurrency.name_fa}
            </h1>
            <span className="text-xs sm:text-sm opacity-70">
              {currentCurrency.name_en}
            </span>
          </div>
          <span className="px-2.5 py-1 bg-card border border-border rounded text-xs sm:text-sm font-mono">
            {currentCurrency.symbol}
          </span>
        </div>

        {/* قیمت لحظه‌ای */}
        <div className="p-3.5 sm:p-4 bg-card shadow-lg rounded-xl flex justify-between items-center text-sm sm:text-base">
          <span className="text-dim">قیمت فعلی:</span>
          <span className="text-lg sm:text-xl font-bold text-main">
            {Number(currentCurrency.price).toLocaleString("fa-IR")}{" "}
            <span className="text-xs sm:text-sm font-normal">
              {currentCurrency.currency}
            </span>
          </span>
        </div>
      </div>

      {/* بالاترین و پایین‌ترین قیمت - در موبایل ۱ ستونه و در تبلت ۲ ستونه */}
      <div className="my-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl sm:rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
          <div className="mb-2 sm:mb-4 flex items-center justify-between">
            <span className="text-xs sm:text-sm opacity-70">بالاترین قیمت</span>
            <div className="rounded-lg sm:rounded-xl border border-border p-1.5 text-success">
              <TrendingUp size={18} />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-main">
            {currentCurrency.high != null
              ? Number(currentCurrency.high).toLocaleString("fa-IR")
              : "—"}
          </p>
        </div>

        <div className="rounded-xl sm:rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
          <div className="mb-2 sm:mb-4 flex items-center justify-between">
            <span className="text-xs sm:text-sm opacity-70">
              پایین‌ترین قیمت
            </span>
            <div className="rounded-lg sm:rounded-xl border border-border p-1.5 text-danger">
              <TrendingDown size={18} />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-main">
            {currentCurrency.low != null
              ? Number(currentCurrency.low).toLocaleString("fa-IR")
              : "—"}
          </p>
        </div>
      </div>

      {/* بخش معاملات (خرید و فروش) */}
      <div className="mt-4">
        {/* کارت نمایش موجودی فعلی کاربر */}
        <div
          className="flex items-center justify-between p-3 mb-3 bg-card border border-border rounded-xl text-xs sm:text-sm"
          dir="rtl"
        >
          <div className="flex items-center gap-2 text-dim">
            <Coins size={18} />
            <span>موجودی شما:</span>
          </div>
          <div className="font-bold text-main">
            <span>{userBalance.toLocaleString("fa-IR")}</span>{" "}
            <span className="text-xs font-medium opacity-80">
              {currentCurrency.name_fa || currentCurrency.symbol}
            </span>
          </div>
        </div>

        {/* تب‌های خرید و فروش */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-card border border-line rounded-2xl mb-4">
          <button
            type="button"
            onClick={() => setTradeTab("buy")}
            className={`py-2 rounded-xl font-bold transition text-xs sm:text-sm cursor-pointer truncate px-2 ${
              tradeTab === "buy"
                ? "bg-success text-white shadow-md"
                : "text-dim hover:text-main"
            }`}
          >
            خرید {currentCurrency.name_fa}
          </button>

          <button
            type="button"
            onClick={() => setTradeTab("sell")}
            className={`py-2 rounded-xl font-bold transition text-xs sm:text-sm cursor-pointer truncate px-2 ${
              tradeTab === "sell"
                ? "bg-danger text-white shadow-md"
                : "text-dim hover:text-main"
            }`}
          >
            فروش {currentCurrency.name_fa}
          </button>
        </div>

        {/* فرم متناسب با تب */}
        {tradeTab === "buy" ? (
          <BuyCurrency currentCurrency={currentCurrency} />
        ) : (
          <div className="p-4 sm:p-6 bg-card border border-line rounded-2xl text-main">
            <SellCurrencyForm
              currentCurrency={currentCurrency}
              userBalance={userBalance}
            />
          </div>
        )}
      </div>
    </div>
  );
}
