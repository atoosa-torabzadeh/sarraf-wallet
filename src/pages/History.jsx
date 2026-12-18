import { useContext, useState } from "react";
import { Trash2 } from "lucide-react";
import { WalletContext } from "../Contexes/WalletContext";

export default function History() {
  const { state, dispatch } = useContext(WalletContext);
  const transactions = state?.transactions ?? [];
  const [filter, setFilter] = useState("all");

  const filters = [
    { value: "all", label: "همه" },
    { value: "income", label: "درآمد" },
    { value: "expense", label: "هزینه" },
    { value: "buy", label: "خرید ارز" },
    { value: "sell", label: "فروش ارز" },
  ];

  const filteredTransactions = transactions.filter((item) => {
    return filter === "all" || item.type === filter;
  });

  // تابع تعیین متن و استایل رنگی نوع تراکنش
  const getTypeBadge = (type) => {
    switch (type) {
      case "income":
        return {
          label: "درآمد",
          className: "bg-emerald-50 text-emerald-600 border border-emerald-200",
        };
      case "expense":
        return {
          label: "هزینه",
          className: "bg-rose-50 text-rose-600 border border-rose-200",
        };
      case "buy":
        return {
          label: "خرید ارز",
          className: "bg-amber-50 text-amber-600 border border-amber-200",
        };
      case "sell":
        return {
          label: "فروش ارز",
          className: "bg-blue-50 text-blue-600 border border-blue-200",
        };
      default:
        return {
          label: "نامشخص",
          className: "bg-slate-100 text-slate-500 border border-slate-200",
        };
    }
  };

  const handleDelete = (id) => {
    dispatch({
      type: "DELETE_TRANSACTION",
      payload: id,
    });
  };

  return (
    <section className="mt-6 flex flex-col gap-6 max-w-2xl mx-auto px-3 sm:px-4 w-full" dir="rtl">
      <h2 className="text-lg sm:text-xl font-bold text-slate-900">تاریخچه تراکنش‌ها</h2>

      {/* دکمه‌های فیلتر ریسپانسیو و اسکرول‌پذیر در نمایشگرهای کوچک */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none sm:flex-wrap sm:justify-center">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              filter === item.value
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* فهرست تراکنش‌ها */}
      <div className="flex flex-col gap-3">
        {filteredTransactions.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
            تراکنشی برای نمایش وجود ندارد.
          </p>
        ) : (
          filteredTransactions.map((item) => {
            const badge = getTypeBadge(item.type);

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300"
              >
                {/* ردیف بالا در موبایل / بخش راست در دسکتاپ: عنوان و برچسب */}
                <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
                  <span
                    className="font-bold text-sm sm:text-base text-slate-800 truncate"
                    title={item.title || ""}
                  >
                    {item.title ||
                      (item.type === "buy" && item.currency
                        ? `خرید ${item.currency}`
                        : item.type === "sell" && item.currency
                        ? `فروش ${item.currency}`
                        : "بدون عنوان")}
                  </span>

                  <span
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-medium shrink-0 ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* ردیف پایین در موبایل / بخش چپ در دسکتاپ: مبلغ و دکمه حذف */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 font-mono">
                    {Number(item.amount || 0).toLocaleString("fa-IR")}{" "}
                    <span className="text-[11px] font-normal text-slate-500">تومان</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="حذف تراکنش"
                    title="حذف تراکنش"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
