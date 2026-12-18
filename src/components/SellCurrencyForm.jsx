import { useState, useContext } from "react";
import { WalletContext } from "../Contexes/WalletContext";

export default function SellCurrencyForm({ currency, currentCurrency }) {
  // پشتیبانی از هر دو نام prop برای جلوگیری از عدم تطابق
  const activeCurrency = currency || currentCurrency;
  const { state, dispatch } = useContext(WalletContext);

  // دریافت موجودی دقیق این ارز از کانتکست
  const userBalance = state.balances?.[activeCurrency?.symbol] || 0;

  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // تشخیص سکه بودن دارایی
  const isCoin =
    activeCurrency?.symbol?.toUpperCase().includes("COIN") ||
    activeCurrency?.symbol?.toUpperCase().includes("SEKE") ||
    activeCurrency?.name_fa?.includes("سکه") ||
    activeCurrency?.name?.includes("سکه");

  const unitPrice = activeCurrency?.sell_price || activeCurrency?.price || 0;
  const totalReceive = Number(amount) * unitPrice;

  // محاسبه درصد سریع بدون تولید اعشار برای سکه
  const handleQuickPercent = (percent) => {
    if (userBalance <= 0) return;
    setError("");

    const rawAmount = userBalance * (percent / 100);

    let finalAmount;
    if (isCoin) {
      const floored = Math.floor(rawAmount);
      // اگر موجودی ۱ باشد یا حاصل صفر شود، حداقل ۱ سکه در نظر گرفته می‌شود
      finalAmount = percent === 100 ? userBalance : Math.max(floored, 1);
    } else {
      finalAmount = parseFloat(rawAmount.toFixed(4));
    }

    setAmount(finalAmount.toString());
  };

  const handleSell = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      setError("لطفاً یک مقدار معتبر وارد کنید.");
      return;
    }

    if (isCoin && !Number.isInteger(numericAmount)) {
      setError("تعداد سکه باید عدد صحیح باشد (نمی‌تواند اعشاری باشد).");
      return;
    }

    if (numericAmount > userBalance) {
      setError("مقدار فروش نمی‌تواند بیشتر از موجودی شما باشد!");
      return;
    }

    dispatch({
      type: "SELL_CURRENCY",
      payload: {
        currency: activeCurrency.symbol,
        amount: numericAmount,
        totalIncome: totalReceive,
      },
    });

    setSuccess(
      `فروش با موفقیت ثبت شد! مبلغ ${totalReceive.toLocaleString("fa-IR")} تومان به کیف پول افزوده شد.`
    );
    setAmount("");
  };

  return (
    <div className="space-y-4" dir="rtl">
      <form onSubmit={handleSell} className="space-y-4">
        {/* مقدار فروش */}
        <div>
          <div className="flex justify-between items-center mb-1 text-xs text-slate-500">
            <span>مقدار فروش ({activeCurrency?.symbol})</span>
            <span>موجودی: {userBalance.toLocaleString("fa-IR")}</span>
          </div>

          <input
            type="number"
            step={isCoin ? "1" : "any"}
            min={isCoin ? "1" : "0"}
            placeholder="0"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white text-left focus:outline-none focus:border-rose-500 transition"
          />

          {/* دکمه‌های انتخاب سریع درصد */}
          <div className="grid grid-cols-4 gap-2 mt-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handleQuickPercent(pct)}
                className="py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-600 transition text-slate-600 dark:text-slate-400 font-medium"
              >
                {pct === 100 ? "کل" : `${pct}٪`}
              </button>
            ))}
          </div>
        </div>

        {/* پیش‌نمایش مبلغ دریافتی */}
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            مبلغ دریافتی (تومان)
          </label>
          <div className="w-full bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white text-left font-mono text-sm">
            {totalReceive > 0 ? totalReceive.toLocaleString("fa-IR") : "۰"}
          </div>
        </div>

        {/* پیام‌های وضعیت */}
        {error && (
          <p className="text-xs text-rose-500 text-center font-medium">{error}</p>
        )}
        {success && (
          <p className="text-xs text-emerald-500 text-center font-medium">{success}</p>
        )}

        {/* دکمه ثبت فروش */}
        <button
          type="submit"
          disabled={userBalance <= 0}
          className="w-full py-3 rounded-xl bg-rose-600 text-white font-bold hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
        >
          {userBalance <= 0
            ? "موجودی این ارز صفر است"
            : `ثبت فروش ${activeCurrency?.name_fa || activeCurrency?.symbol}`}
        </button>
      </form>
    </div>
  );
}
