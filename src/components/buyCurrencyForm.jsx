import { useContext, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";

export default function BuyCurrency({ currentCurrency }) {
  const { state, dispatch } = useContext(WalletContext);
  const tomanBalance = Number(state.balances?.IRT || 0);

  // ۱. مقدار اینپوت بالا (تعداد/مقدار دارایی) - پیش‌فرض ۱ واحد
  const [amount, setAmount] = useState(1);
  const [error, setError] = useState("");

  // ۲. استخراج قیمت واحد و نماد از currentCurrency
  const unitPrice = Number(
    currentCurrency?.price || currentCurrency?.last_price || 0,
  );
  const currencySymbol = currentCurrency?.symbol || "واحد";

  // ۳. محاسبه مبلغ کل به تومان
  const totalPrice = (Number(amount) || 0) * unitPrice;

  // عملکرد دکمه خرید
  const handleBuy = (e) => {
    e.preventDefault();

    // پاک‌کردن خطای قبلی هنگام تلاش دوباره
    setError("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("لطفاً مقدار معتبری برای خرید وارد کن.");
      return;
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      setError("قیمت ارز معتبر نیست.");
      return;
    }

    if (totalPrice > tomanBalance) {
      setError("موجودی تومان برای این خرید کافی نیست.");
      return;
    }

    dispatch({
      type: "BUY_CURRENCY",
      payload: {
        currency: currencySymbol,
        amount: numericAmount,
        totalCost: totalPrice,
      },
    });
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm mx-8">
      <h3 className="text-lg font-bold text-main mb-4">خرید / ثبت سفارش</h3>

      <form onSubmit={handleBuy} className="space-y-4">
        {/* اینپوت بالا: مقدار دارایی */}
        <div>
          <label className="block text-sm text-main/70 mb-1">
            مقدار ({currencySymbol})
          </label>
          <div className="relative flex items-center">
            <input
              type="number"
              min="0.0001"
              step="any"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-card border border-border rounded-xl px-4 py-3 text-main focus:outline-none focus:border-main"
            />
            <span className="absolute left-4 text-sm text-main/60">
              {currencySymbol}
            </span>
          </div>
        </div>

        {/* اینپوت پایین: مبلغ معادل به تومان (فقط نمایشی) */}
        <div>
          <label className="block text-sm text-main/70 mb-1">
            مبلغ پرداختی (تومان)
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              readOnly
              value={totalPrice ? totalPrice.toLocaleString("fa-IR") : "۰"}
              className="w-full bg-card/50 border border-border rounded-xl px-4 py-3 text-main cursor-not-allowed"
            />
            <span className="absolute left-4 text-sm text-main/60">تومان</span>
          </div>
        </div>

        {/* دکمه خرید */}
        <button
          type="submit"
          className="w-full bg-main text-card font-bold py-3 rounded-xl transition-opacity hover:opacity-90 mt-2"
        >
          ثبت خرید {currencySymbol}
        </button>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </form>
    </div>
  );
}
