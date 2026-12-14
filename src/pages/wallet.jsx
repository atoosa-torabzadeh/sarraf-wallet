import { useContext, useMemo, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";

const assetNames = {
  USD: "دلار آمریکا",
  EUR: "یورو",
  GBP: "پوند انگلیس",
  AED: "درهم امارات",
  TRY: "لیر ترکیه",
  BTC: "بیت‌کوین",
  ETH: "اتریوم",
  USDT: "تتر",
  DOGE: "دوج‌کوین",
  ROB_DOWN: "روبل",
};

const assetIcons = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د",
  TRY: "₺",
  BTC: "₿",
  ETH: "Ξ",
  USDT: "₮",
  DOGE: "Ð",
  ROB_DOWN: "₽",
};

function formatNumber(value, maximumFractionDigits = 0) {
  const number = Number(value);

  if (!Number.isFinite(number)) return "۰";

  return number.toLocaleString("fa-IR", { maximumFractionDigits });
}

function Wallet() {
  const { state, dispatch } = useContext(WalletContext);

  const [chargeAmount, setChargeAmount] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const balances = state?.balances ?? {};
  const tomanBalance = Number(balances.IRT ?? 0);

  const assets = useMemo(
    () =>
      Object.entries(balances).filter(
        ([currency, amount]) =>
          currency !== "IRT" && Number(amount) > 0,
      ),
    [balances],
  );

  function handleCharge(event) {
    event.preventDefault();

    const amount = Number(chargeAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setMessageType("error");
      setMessage("لطفاً یک مبلغ معتبر وارد کنید.");
      return;
    }

    // قرارداد فعلی reducer: payload در ADD_BALANCE یک عدد است.
    dispatch({
      type: "ADD_BALANCE",
      payload: amount,
    });

    setChargeAmount("");
    setMessageType("success");
    setMessage(`${formatNumber(amount)} تومان به کیف پول اضافه شد.`);
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-(--color-app) px-4 py-6 text-(--color-main) sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-medium text-(--color-brand)">
              حساب کاربری صرّاف
            </p>

            <h1 className="text-2xl font-black sm:text-3xl">
              کیف پول من
            </h1>

            <p className="mt-2 text-sm text-(--color-dim)">
              مدیریت موجودی تومان و دارایی‌های خریداری‌شده
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-full border border-(--color-line) bg-(--color-card) px-4 py-2 text-sm">
            <span className="size-2 rounded-full bg-(--color-success)" />
            <span className="text-(--color-dim)">کیف پول فعال</span>
          </div>
        </header>

        <section className="relative mb-6 overflow-hidden rounded-3xl bg-(--color-primary) p-6 text-white shadow-xl sm:p-8">
          <div className="absolute -left-10 -top-14 size-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-20 -right-12 size-52 rounded-full bg-black/10" />

          <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm text-white/80">
                <span className="flex size-8 items-center justify-center rounded-full bg-white/15">
                  ◈
                </span>
                <span>موجودی تومان</span>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <strong className="text-4xl font-black sm:text-5xl">
                  {formatNumber(tomanBalance)}
                </strong>
                <span className="pb-1 text-sm text-white/80">تومان</span>
              </div>

              <p className="mt-4 text-xs text-white/70">
                موجودی قابل‌استفاده برای خرید ارز و سکه
              </p>
            </div>

            <div className="flex size-20 items-center justify-center rounded-3xl border border-white/20 bg-white/15 text-4xl font-black backdrop-blur">
              ﷼
            </div>
          </div>
        </section>

        <section className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-(--color-line) bg-(--color-card) p-4">
            <p className="text-xs text-(--color-dim)">تعداد دارایی‌ها</p>
            <p className="mt-2 text-2xl font-black">
              {formatNumber(assets.length)}
            </p>
          </div>

          <div className="rounded-2xl border border-(--color-line) bg-(--color-card) p-4">
            <p className="text-xs text-(--color-dim)">وضعیت حساب</p>
            <p className="mt-2 font-bold text-(--color-success)">فعال</p>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="h-fit rounded-3xl border border-(--color-line) bg-(--color-card) p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-(--color-muted) text-xl font-black text-(--color-primary)">
                +
              </div>

              <div>
                <h2 className="font-black">شارژ کیف پول</h2>
                <p className="mt-1 text-xs text-(--color-dim)">
                  افزایش موجودی تومان
                </p>
              </div>
            </div>

            <form onSubmit={handleCharge}>
              <label
                htmlFor="chargeAmount"
                className="mb-2 block text-sm font-medium"
              >
                مبلغ شارژ
              </label>

              <div className="relative">
                <input
                  id="chargeAmount"
                  type="number"
                  min="1"
                  step="1"
                  value={chargeAmount}
                  onChange={(event) => {
                    setChargeAmount(event.target.value);
                    setMessage("");
                  }}
                  placeholder="مثلاً ۱۰۰۰۰۰۰"
                  className="w-full rounded-2xl border border-(--color-line) bg-(--color-app) px-4 py-3 pl-16 text-left text-(--color-main) outline-none transition placeholder:text-right placeholder:text-(--color-dim) focus:border-(--color-primary) focus:ring-2 focus:ring-(--color-muted)"
                />

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-(--color-dim)">
                  تومان
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[100000, 500000, 1000000].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setChargeAmount(String(amount));
                      setMessage("");
                    }}
                    className="rounded-xl border border-(--color-line) bg-(--color-app) px-2 py-2 text-xs transition hover:border-(--color-primary) hover:text-(--color-primary)"
                  >
                    {formatNumber(amount)}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="mt-4 w-full rounded-2xl bg-(--color-primary) px-5 py-3 font-black text-white transition hover:bg-(--color-primary-hover) active:scale-[0.98]"
              >
                افزایش موجودی
              </button>
            </form>

            {message && (
              <p
                role="status"
                className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                  messageType === "success"
                    ? "border-(--color-success) text-(--color-success)"
                    : "border-(--color-loss) text-(--color-loss)"
                }`}
              >
                {message}
              </p>
            )}

            <div className="mt-5 border-t border-(--color-line) pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-(--color-dim)">امنیت تراکنش</span>
                <span className="font-bold text-(--color-success)">● امن</span>
              </div>
            </div>
          </aside>

          <section className="rounded-3xl border border-(--color-line) bg-(--color-card) p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">دارایی‌های من</h2>
                <p className="mt-1 text-sm text-(--color-dim)">
                  ارزها و سکه‌هایی که خریداری کرده‌اید
                </p>
              </div>

              <span className="rounded-full bg-(--color-muted) px-4 py-2 text-xs font-bold text-(--color-primary)">
                {formatNumber(assets.length)} دارایی
              </span>
            </div>

            {assets.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-(--color-line) bg-(--color-app) px-5 py-10 text-center">
                <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-(--color-muted) text-3xl text-(--color-primary)">
                  ◈
                </div>

                <h3 className="font-black">هنوز دارایی‌ای ندارید</h3>

                <p className="mt-2 max-w-sm text-sm leading-7 text-(--color-dim)">
                  پس از خرید ارز یا سکه از صفحهٔ بازار، مقدار دارایی شما
                  در این قسمت نمایش داده می‌شود.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assets.map(([currency, amount]) => (
                  <article
                    key={currency}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-(--color-line) bg-(--color-app) p-4 transition hover:border-(--color-primary)"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--color-muted) text-xl font-black text-(--color-primary)">
                        {assetIcons[currency] || "◈"}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-black">
                          {assetNames[currency] || currency}
                        </h3>
                        <p className="mt-1 text-xs text-(--color-dim)">
                          {currency}
                        </p>
                      </div>
                    </div>

                    <div className="text-left">
                      <p className="font-black">
                        {formatNumber(amount, 8)}
                      </p>
                      <p className="mt-1 text-xs text-(--color-dim)">
                        {currency}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default Wallet;
