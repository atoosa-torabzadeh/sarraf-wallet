
import { useContext, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";

export default function Setting() {
  const { state, dispatch } = useContext(WalletContext);
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");

  const handleSaveBudget = () => {
    const trimBudget = String(budget).trim();

    if (!trimBudget) {
      setError("لطفا یک مبلغی برای شارژ کیف پول وارد نمایید");
      return;
    }

    if (!/^\d+$/.test(trimBudget)) {
      setError("بودجه باید فقط شامل عدد باشد");
      return;
    }

    const numericBudget = Number(trimBudget);

    if (numericBudget <= 0) {
      setError("بودجه باید بزرگ‌تر از صفر باشد");
      return;
    }

    setError("");
    dispatch({
      type: "SET_BUDGET",
      payload: numericBudget,
    });
    setBudget("");
  };

  const handleChangeCurrency = (e) => {
    dispatch({
      type: "SET_CURRENCY",
      payload: e.target.value,
    });
  };

  return (
    <div className="min-h-screen space-y-6 bg-app p-4 text-main">
      {/* کارت تنظیم بودجه */}
      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-main">
          تنظیم بودجه ماهانه
        </h2>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="مبلغ به تومان"
            value={budget}
            onChange={(e) => {
              setBudget(e.target.value);
              setError("");
            }}
            className="
              flex-1 rounded-xl border border-line bg-muted p-2
              text-main outline-none placeholder:text-dim
              focus:border-brand focus:ring-2 focus:ring-brand/20
            "
          />

          <button
            onClick={handleSaveBudget}
            className="
              rounded-xl bg-brand px-5 py-2 text-white
              transition hover:opacity-90
            "
          >
            ذخیره
          </button>
        </div>

        {error && (
          <p className="mt-2 text-sm text-loss">
            {error}
          </p>
        )}

        <p className="mt-4 text-sm text-dim">
          بودجهٔ ماهانهٔ فعلی:{" "}
          <span className="font-bold text-main">
            {state.monthlyBudget.toLocaleString()}
          </span>
        </p>
      </section>

      {/* کارت انتخاب واحد ارزی */}
      <section className="rounded-2xl border border-line bg-card p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-main">
            واحد ارزی
          </h2>

          <p className="mt-1 text-sm text-dim">
            واحد نمایش دارایی‌ها را انتخاب کنید
          </p>
        </div>

        <label
          htmlFor="currency"
          className="mb-2 block text-sm font-medium text-main"
        >
          ارز مورد نظر
        </label>

        <select
          id="currency"
          value={state.currency}
          onChange={handleChangeCurrency}
          className="
            w-full rounded-xl border border-line bg-muted p-3
            text-main outline-none
            focus:border-brand focus:ring-2 focus:ring-brand/20
          "
        >
          <option value="IRT" className="bg-card text-main">
            تومان
          </option>

          <option value="USD" className="bg-card text-main">
            دلار
          </option>

          <option value="EUR" className="bg-card text-main">
            یورو
          </option>
        </select>

        <p className="mt-4 text-sm text-dim">
          واحد انتخاب‌شده:{" "}
          <span className="font-bold text-main">
            {state.currency === "IRT" && "تومان"}
            {state.currency === "USD" && "دلار"}
            {state.currency === "EUR" && "یورو"}
          </span>
        </p>
      </section>
    </div>
  );
}
