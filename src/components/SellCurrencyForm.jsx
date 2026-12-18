import { useState, useContext } from "react";
import { WalletContext } from "../Contexes/WalletContext";

export default function SellCurrencyForm({ currentCurrency, userBalance = 0 }) {
  const { dispatch } = useContext(WalletContext);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // تشخیص دقیق سکه (از روی نماد انگلیسی یا نام فارسی مثل «سکه تمام»، «امامی» و...)
  const isCoin =
    currentCurrency?.symbol?.toUpperCase().includes("COIN") ||
    currentCurrency?.name_fa?.includes("سکه") ||
    currentCurrency?.name?.includes("سکه");

  // دریافت قیمت لحظه‌ای و محاسبه کل مبلغ دریافتی به تومان
  const unitPrice = currentCurrency?.sell_price || currentCurrency?.price || 0;
  const totalReceive = Number(amount) * unitPrice;

  // انتخاب درصدی سریع با جلوگیری از اعشاری شدن سکه‌ها
  const handleQuickPercent = (percent) => {
    if (userBalance <= 0) return;
    setError("");

    const rawAmount = userBalance * (percent / 100);

    let finalAmount;
    if (isCoin) {
      // برای سکه فقط عدد صحیح در نظر گرفته می‌شود
      const floored = Math.floor(rawAmount);
      finalAmount = percent === 100 ? userBalance : Math.max(floored, 1);
    } else {
      // برای بقیه ارزها تا ۴ رقم اعشار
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
      setError("تعداد سکه نمی‌تواند اعشاری باشد. لطفاً عدد صحیح وارد کنید.");
      return;
    }

    if (numericAmount > userBalance) {
      setError("مقدار فروش نمی‌تواند بیشتر از موجودی شما باشد!");
      return;
    }

    // ارسال اکشن فروش به کانتکست (هماهنگ با کلید totalIncome در ردیوسر)
    dispatch({
      type: "SELL_CURRENCY",
      payload: {
        currency: currentCurrency.symbol,
        amount: numericAmount,
        totalIncome: totalReceive,
      },
    });

    setSuccess(
      `فروش با موفقیت ثبت شد! مبلغ ${totalReceive.toLocaleString("fa-IR")} تومان به کیف پول اضافه گردید.`
    );
    setAmount("");
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm" dir="rtl">
      <h3 className="text-lg font-bold text-main mb-4 text-center">
        فروش / ثبت سفارش
      </h3>

      <form onSubmit={handleSell}>
        {/* ۱. فیلد مقدار فروش و دکمه‌های درصدی */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1.5 text-xs text-dim">
            <span>مقدار فروش ({currentCurrency?.symbol})</span>
            <span>حداکثر موجودی: {userBalance.toLocaleString("fa-IR")}</span>
          </div>

          <input
            type="number"
            step={isCoin ? "1" : "any"}
            placeholder="0"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError("");
            }}
            className="w-full bg-input border border-border rounded-xl px-4 py-2.5 text-main text-left focus:outline-none focus:border-danger transition-colors font-mono"
          />

          {/* دکمه‌های درصدی سریع */}
          <div className="grid grid-cols-4 gap-2 mt-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handleQuickPercent(pct)}
                className="py-1 text-xs rounded-lg border border-border hover:bg-danger/10 hover:text-danger hover:border-danger transition-all text-dim font-medium"
              >
                {pct === 100 ? "کل موجودی" : `${pct}٪`}
              </button>
            ))}
          </div>
        </div>

        {/* ۲. پیش‌نمایش مبلغ دریافتی به تومان */}
        <div className="mb-4">
          <label className="block text-xs text-dim mb-1.5">مبلغ دریافتی (تومان)</label>
          <div className="w-full bg-input/50 border border-border rounded-xl px-4 py-2.5 text-main text-left font-mono text-sm">
            {totalReceive > 0 ? totalReceive.toLocaleString("fa-IR") : "۰"}
          </div>
        </div>

        {/* پیام‌های وضعیت */}
        {error && (
          <p className="text-xs text-danger mb-3 text-center">{error}</p>
        )}
        {success && (
          <p className="text-xs text-success mb-3 text-center">{success}</p>
        )}

        {/* دکمه ثبت نهایی فروش */}
        <button
          type="submit"
          disabled={userBalance <= 0}
          className="w-full py-3 rounded-xl bg-danger text-white font-bold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md"
        >
          {userBalance <= 0
            ? "موجودی این ارز صفر است"
            : `ثبت فروش ${currentCurrency?.name_fa || currentCurrency?.symbol}`}
        </button>
      </form>
    </div>
  );
}
