import { useContext, useMemo } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import { AlertCircle, TrendingUp, TrendingDown, Wallet } from "lucide-react";

export default function Dashboard() {
  const { state } = useContext(WalletContext);

  const transactions = Array.isArray(state.transactions)
    ? state.transactions
    : [];

  // بودجه‌ای که از صفحه تنظیمات وارد شده است
  const monthlyBudget = Number(state.monthlyBudget) || 0;

  const {
    totalIncome,
    totalExpense,
    balance,
    displayBalance,
    remainingBudget,
  } = useMemo(() => {
    let income = 0;
    let expense = 0;

    transactions.forEach((transaction) => {
      const amount = Number(transaction.amount);

      // تراکنش‌هایی که مبلغ معتبر ندارند، محاسبه نمی‌شوند
      if (!Number.isFinite(amount) || amount < 0) {
        return;
      }

      if (transaction.type === "income") {
        income += amount;
      }

      if (transaction.type === "expense") {
        expense += amount;
      }
    });

    // مانده واقعی بر اساس تراکنش‌ها
    const calculatedBalance = income - expense;

    // مقدار واقعی می‌تواند منفی باشد،
    // اما مقدار نمایش‌داده‌شده هیچ‌وقت منفی نخواهد بود
    const safeBalance = Math.max(calculatedBalance, 0);

    // مقدار باقی‌مانده از بودجه
    // اگر هزینه از بودجه بیشتر شود، صفر نمایش داده می‌شود
    const budgetRemaining = Math.max(monthlyBudget - expense, 0);

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: calculatedBalance,
      displayBalance: safeBalance,
      remainingBudget: budgetRemaining,
    };
  }, [transactions, monthlyBudget]);

  // اتصال تراکنش‌ها به بودجه تنظیمات
  const isOverBudget = monthlyBudget > 0 && totalExpense > monthlyBudget;

  return (
    <main className="min-h-screen space-y-6 bg-app p-4 text-main sm:p-6">
      {/* عنوان صفحه */}
      <header className="mb-4">
        <h1 className="text-2xl font-bold">داشبورد مالی</h1>

        <p className="mt-1 text-sm text-dim">
          نمای کلی درآمدها، هزینه‌ها و وضعیت بودجه
        </p>
      </header>

      {/* کارت‌های آماری */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* کارت مانده‌حساب */}
        <article
          className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
            isOverBudget ? "border-danger bg-danger/10" : "border-line bg-card"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-sm font-medium ${
                isOverBudget ? "text-danger" : "text-main"
              }`}
            >
              مانده‌حساب
            </span>

            <Wallet
              className={`h-5 w-5 ${isOverBudget ? "text-danger" : "text-dim"}`}
            />
          </div>

          <div className="mt-3">
            <span
              className={`text-3xl font-extrabold ${
                isOverBudget ? "text-danger" : "text-main"
              }`}
            >
              {displayBalance.toLocaleString("fa-IR")}
            </span>

            <span className="mr-2 text-xs text-dim">تومان</span>
          </div>

          <p className="mt-2 text-xs text-dim">
            درآمدها منهای هزینه‌های ثبت‌شده
          </p>

          {isOverBudget && (
            <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-danger">
              <AlertCircle className="h-4 w-4 shrink-0" />

              <span>هزینه‌ها از سقف بودجهٔ تعیین‌شده بیشتر شده‌اند.</span>
            </div>
          )}
        </article>

        {/* کارت مجموع درآمدها */}
        <article className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-dim">مجموع درآمدها</span>

            <TrendingUp className="h-5 w-5 text-profit" />
          </div>

          <div className="mt-3">
            <span className="text-3xl font-extrabold text-profit">
              {totalIncome.toLocaleString("fa-IR")}
            </span>

            <span className="mr-2 text-xs text-dim">تومان</span>
          </div>

          <p className="mt-2 text-xs text-dim">مجموع درآمدهای ثبت‌شده</p>
        </article>

        {/* کارت مجموع هزینه‌ها و بودجه */}
        <article className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-dim">مجموع هزینه‌ها</span>

            <TrendingDown className="h-5 w-5 text-loss" />
          </div>

          <div className="mt-3">
            <span className="text-3xl font-extrabold text-loss">
              {totalExpense.toLocaleString("fa-IR")}
            </span>

            <span className="mr-2 text-xs text-dim">تومان</span>
          </div>

          {/* بودجه ثبت‌شده در تنظیمات */}
          <div className="mt-4 border-t border-line pt-3 text-xs">
            <div className="flex justify-between text-dim">
              <span>سقف بودجه:</span>

              <span className="font-semibold text-main">
                {monthlyBudget > 0
                  ? `${monthlyBudget.toLocaleString("fa-IR")} تومان`
                  : "تعیین نشده"}
              </span>
            </div>

            {/* مانده بودجه */}
            <div className="mt-2 flex justify-between text-dim">
              <span>مانده بودجه:</span>

              <span
                className={`font-semibold ${
                  isOverBudget ? "text-danger" : "text-main"
                }`}
              >
                {monthlyBudget > 0
                  ? `${remainingBudget.toLocaleString("fa-IR")} تومان`
                  : "تعیین نشده"}
              </span>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
