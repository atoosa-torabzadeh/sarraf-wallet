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
    <section className="mt-6 flex flex-col gap-6" dir="rtl">
      <h2 className="text-xl font-bold text-slate-900">تاریخچه تراکنش‌ها</h2>

      {/* دکمه‌های فیلتر وسط‌چین */}
      <div className="flex flex-wrap justify-center gap-2">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
              filter === item.value
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* فهرست تراکنش‌ها با گرید ستونی منظم */}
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
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
              >
                {/* بخش راست: عنوان */}
                <div className="min-w-0 flex-1">
                  <span
                    className="block truncate font-semibold text-slate-800"
                    title={item.title || ""}
                  >
                    {item.title ||
                      (item.type === "buy" && item.currency
                        ? `خرید ${item.currency}`
                        : "بدون عنوان")}
                  </span>
                </div>

                {/* بخش وسط: نشانگر نوع تراکنش با رنگ اختصاصی و عرض ثابت برای جلوگیری از جلو و عقب شدن */}
                <div className="flex w-32 shrink-0 justify-center">
                  <span
                    className={`rounded-lg px-3 py-1 text-xs font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* بخش چپ: مبلغ و دکمه حذف تراز شده */}
                <div className="flex shrink-0 items-center justify-end gap-4 min-w-[150px]">
                  <span className="text-sm font-bold text-slate-900 dir-ltr text-left">
                    {Number(item.amount || 0).toLocaleString("fa-IR")} تومان
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label="حذف تراکنش"
                    title="حذف تراکنش"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={18} />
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
