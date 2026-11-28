
import { useContext, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import {
  Wallet as WalletIcon,
  ArrowDownLeft,
  AlertCircle,
  ArrowUpRight,
  Coins,
} from "lucide-react";

export default function Wallet() {
  // نرخ هر واحد ارز به تومان
  const EXCHANGE_RATES = {
    USD: 60000,
    EUR: 65000,
  };

  const { state, dispatch } = useContext(WalletContext);

  // استیت‌های شارژ تومان
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  // استیت‌های خرید ارز
  const [targetCurrency, setTargetCurrency] = useState("USD");
  const [buyAmount, setBuyAmount] = useState("");
  const [buyError, setBuyError] = useState("");

  // تابع شارژ تومان (ساده و بدون ریجکس)
  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const trimmed = amount.trim();

    if (!trimmed) {
      setError("لطفاً مبلغ شارژ را وارد کنید.");
      return;
    }

    const numericAmount = Number(trimmed);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError("لطفاً یک مبلغ عددی معتبر و بزرگ‌تر از صفر وارد کنید.");
      return;
    }

    dispatch({
      type: "ADD_BALANCE",
      payload: numericAmount,
    });

    setAmount("");
  };

  // تابع خرید ارز (کسر از تومان و افزایش ارز)
  const handleBuySubmit = (event) => {
    event.preventDefault();
    setBuyError("");

    const trimmed = buyAmount.trim();

    if (!trimmed) {
      setBuyError("لطفاً تعداد ارز مورد نظر را وارد کنید.");
      return;
    }

    const numericBuyAmount = Number(trimmed);

    if (isNaN(numericBuyAmount) || numericBuyAmount <= 0) {
      setBuyError("لطفاً یک تعداد معتبر و بزرگ‌تر از صفر وارد کنید.");
      return;
    }

    const rate = EXCHANGE_RATES[targetCurrency];
    const totalCost = numericBuyAmount * rate;

    // بررسی اینکه آیا پول کافی در کیف پول موجود است یا نه
    if (state.balances.IRT < totalCost) {
      setBuyError(
        `موجودی کیف پول کافی نیست! هزینه این خرید: ${totalCost.toLocaleString(
          "fa-IR"
        )} تومان است.`
      );
      return;
    }

    // ارسال دستور کسر از تومان و اضافه به ارز به ردیوسر
    dispatch({
      type: "BUY_CURRENCY",
      payload: {
        currency: targetCurrency,
        amount: numericBuyAmount,
        totalCost: totalCost,
      },
    });

    setBuyAmount("");
  };

  return (
    <main className="min-h-screen bg-app px-4 py-10 text-main transition-colors duration-300 sm:px-6">
      <div className="mx-auto max-w-xl space-y-8">
        {/* هدر صفحه */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">کیف پول من</h1>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <WalletIcon className="h-6 w-6" />
          </div>
        </header>

        {/* جعبه نمایش موجودی‌ها (تومان، دلار، یورو) تا کاربر همه را ببیند */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* موجودی تومان */}
          <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
            <span className="text-xs text-dim">موجودی تومان</span>
            <p className="mt-2 text-lg font-bold">
              {(state.balances.IRT || 0).toLocaleString("fa-IR")}{" "}
              <span className="text-xs font-normal text-dim">تومان</span>
            </p>
          </div>

          {/* موجودی دلار */}
          <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
            <span className="text-xs text-dim">موجودی دلار (USD)</span>
            <p className="mt-2 text-lg font-bold">
              {(state.balances.USD || 0).toLocaleString("fa-IR")}{" "}
              <span className="text-xs font-normal text-dim">$</span>
            </p>
          </div>

          {/* موجودی یورو */}
          <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
            <span className="text-xs text-dim">موجودی یورو (EUR)</span>
            <p className="mt-2 text-lg font-bold">
              {(state.balances.EUR || 0).toLocaleString("fa-IR")}{" "}
              <span className="text-xs font-normal text-dim">€</span>
            </p>
          </div>
        </div>

        {/* ۱. کارت فرم شارژ تومان */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-2 border-b border-line pb-3">
            <ArrowDownLeft className="h-5 w-5 text-brand" />
            <h2 className="text-lg font-bold">شارژ حساب تومان</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="money" className="mb-2 block text-sm font-medium">
                مبلغ شارژ به تومان
              </label>
              <input
                type="text"
                id="money"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="مثلاً ۵۰۰۰۰۰"
                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-main outline-none transition placeholder:text-dim/50 focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-loss">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              <ArrowDownLeft className="h-5 w-5" />
              <span>شارژ کیف پول</span>
            </button>
          </form>
        </div>

        {/* ۲. کارت فرم خرید ارز */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-brand" />
              <h2 className="text-lg font-bold">تبدیل و خرید ارز</h2>
            </div>
          </div>

          <form onSubmit={handleBuySubmit} className="space-y-4">
            {/* انتخاب ارز */}
            <div>
              <label className="mb-2 block text-sm font-medium">انتخاب ارز</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTargetCurrency("USD")}
                  className={`flex flex-col items-center justify-center rounded-xl border p-3 transition ${
                    targetCurrency === "USD"
                      ? "border-brand bg-brand/10 text-brand font-bold"
                      : "border-line bg-card text-dim hover:bg-muted"
                  }`}
                >
                  <span>دلار (USD)</span>
                  <span className="mt-1 text-xs text-dim">
                    هر واحد: {EXCHANGE_RATES.USD.toLocaleString("fa-IR")} تومان
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTargetCurrency("EUR")}
                  className={`flex flex-col items-center justify-center rounded-xl border p-3 transition ${
                    targetCurrency === "EUR"
                      ? "border-brand bg-brand/10 text-brand font-bold"
                      : "border-line bg-card text-dim hover:bg-muted"
                  }`}
                >
                  <span>یورو (EUR)</span>
                  <span className="mt-1 text-xs text-dim">
                    هر واحد: {EXCHANGE_RATES.EUR.toLocaleString("fa-IR")} تومان
                  </span>
                </button>
              </div>
            </div>

            {/* ورودی تعداد خرید */}
            <div>
              <label htmlFor="buyAmount" className="mb-2 block text-sm font-medium">
                تعداد واحد ({targetCurrency})
              </label>
              <input
                type="text"
                id="buyAmount"
                value={buyAmount}
                onChange={(e) => setBuyAmount(e.target.value)}
                placeholder="مثلاً 10"
                className="w-full rounded-xl border border-line bg-card px-4 py-3 text-main outline-none transition placeholder:text-dim/50 focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>

            {/* پیش‌نمایش قیمت کل به کاربر */}
            {Number(buyAmount) > 0 && !isNaN(Number(buyAmount)) && (
              <div className="flex items-center justify-between rounded-xl bg-muted p-3 text-sm">
                <span className="text-dim">هزینه کل پرداختی از کیف پول:</span>
                <span className="font-bold text-main">
                  {(
                    Number(buyAmount) * EXCHANGE_RATES[targetCurrency]
                  ).toLocaleString("fa-IR")}{" "}
                  تومان
                </span>
              </div>
            )}

            {/* خطای خرید ارز */}
            {buyError && (
              <div className="flex items-center gap-2 text-sm text-loss">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{buyError}</span>
              </div>
            )}

            {/* دکمه خرید */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              <ArrowUpRight className="h-5 w-5" />
              <span>خرید {targetCurrency === "USD" ? "دلار" : "یورو"}</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
