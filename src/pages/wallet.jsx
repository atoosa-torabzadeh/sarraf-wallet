import React, { useState, useEffect, useContext } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import MarketApi from "../api/marketApi";
import {
  Wallet as WalletIcon,
  ArrowDownLeft,
  Coins,
  CreditCard,
  TrendingUp,
} from "lucide-react";

export default function Wallet() {
  const { state, dispatch } = useContext(WalletContext);
  const [chargeAmount, setChargeAmount] = useState("");
  const [marketData, setMarketData] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  // دریافت داده‌ها و تخت کردن تمام دسته‌بندی‌ها دقیقاً مثل کامپوننت جزئیات
  useEffect(() => {
    let isMounted = true;
    async function fetchMarket() {
      try {
        const res = await MarketApi();
        if (res?.data?.categories) {
          const flatList = Object.values(res.data.categories).flat();
          if (isMounted) {
            setMarketData(flatList);
          }
        }
      } catch (err) {
        console.error("خطا در دریافت اطلاعات بازار:", err);
      }
    }
    fetchMarket();
    return () => {
      isMounted = false;
    };
  }, []);

  // یافتن نام فارسی از روی symbol و فیلد name_fa
  const getPersianName = (key) => {
    if (!key) return "";
    if (key === "IRT") return "تومان";

    const found = marketData.find((item) => item.symbol === key);
    return found?.name_fa || key;
  };

  // افزایش موجودی تومان
  const handleDeposit = (e) => {
    e.preventDefault();
    const amount = Number(chargeAmount);

    if (!amount || amount <= 0) {
      setErrorMsg("لطفاً یک مبلغ معتبر وارد کنید");
      return;
    }

    dispatch({ type: "ADD_BALANCE", payload: amount });

    dispatch({
      type: "ADD_TRANSACTION",
      payload: {
        id: Date.now(),
        title: "شارژ کیف پول",
        amount: amount,
        type: "income",
        category: "واریز به کیف پول",
        date: new Date().toLocaleDateString("fa-IR"),
      },
    });

    setChargeAmount("");
    setErrorMsg("");
  };

  const balances = state?.balances || {};
  const irtBalance = Number(balances.IRT) || 0;

  // دارایی‌های خریداری‌شده (غیر از تومان و موجودی بزرگ‌تر از صفر)
  const assetList = Object.entries(balances).filter(
    ([key, val]) => key !== "IRT" && Number(val) > 0,
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 space-y-6 overflow-x-hidden">
      {/* کارت موجودی کل */}
      <div className="bg-card rounded-3xl p-6 sm:p-8 border border-line shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-dim text-sm">
              <WalletIcon className="w-5 h-5 text-brand" />
              <span>موجودی نقدی (تومان)</span>
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-main">
              {irtBalance.toLocaleString("fa-IR")}{" "}
              <span className="text-lg font-normal text-dim">تومان</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-muted px-4 py-2 rounded-2xl border border-line text-xs sm:text-sm text-main">
            <TrendingUp className="w-4 h-4 text-success" />
            <span>کیف پول هوشمند صرّاف</span>
          </div>
        </div>
      </div>

      {/* بخش پایینی: فرم شارژ و لیست دارایی‌ها */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* فرم شارژ حساب */}
        <div className="lg:col-span-1 bg-card rounded-3xl p-6 shadow-sm border border-line flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-bold text-main">افزایش اعتبار حساب</h2>
            </div>
            <p className="text-xs text-dim mb-6 leading-relaxed">
              مبلغ مورد نظر را به تومان وارد کنید تا موجودی کیف پول شما افزایش یابد.
            </p>

            <form onSubmit={handleDeposit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-dim mb-2">
                  مبلغ شارژ (تومان)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={chargeAmount}
                    onChange={(e) => {
                      setChargeAmount(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="مثال: ۵۰۰,۰۰۰"
                    className="w-full px-4 py-3 rounded-2xl bg-muted border border-line text-main placeholder-dim focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-dim">
                    تومان
                  </span>
                </div>
                {errorMsg && (
                  <p className="text-danger text-xs mt-2 font-medium">
                    {errorMsg}
                  </p>
                )}
              </div>

              {/* مبالغ سریع */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[100000, 500000, 1000000].map((quickVal) => (
                  <button
                    key={quickVal}
                    type="button"
                    onClick={() => {
                      setChargeAmount(quickVal.toString());
                      if (errorMsg) setErrorMsg("");
                    }}
                    className="px-2 py-2 text-xs font-medium rounded-xl bg-muted text-main hover:bg-primary hover:text-white transition cursor-pointer"
                  >
                    {quickVal.toLocaleString("fa-IR")}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-primary hover:bg-primary-hover text-white font-medium text-sm transition shadow-lg cursor-pointer"
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>شارژ آنی کیف پول</span>
              </button>
            </form>
          </div>
        </div>

        {/* کارت لیست دارایی‌ها */}
        <div className="lg:col-span-2 bg-card rounded-3xl p-6 shadow-sm border border-line">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-brand" />
              <h2 className="text-lg font-bold text-main">دارایی‌های من</h2>
            </div>
            <span className="text-xs text-dim bg-muted px-3 py-1 rounded-full font-medium border border-line">
              {assetList.length.toLocaleString("fa-IR")} نوع دارایی
            </span>
          </div>

          {assetList.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-line rounded-2xl">
              <Coins className="w-12 h-12 text-dim mb-3" />
              <p className="text-main text-sm font-medium">
                شما هنوز دارایی خریداری‌شده‌ای ندارید.
              </p>
              <p className="text-xs text-dim mt-1">
                از بخش نرخ بازار می‌توانید ارز یا سکه خریداری کنید.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {assetList.map(([key, amount]) => {
                const faTitle = getPersianName(key);
                return (
                  <div
                    key={key}
                    className="p-4 rounded-2xl border border-line bg-muted flex items-center justify-between hover:border-primary transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-card text-brand flex items-center justify-center font-bold text-sm border border-line">
                        {key.substring(0, 3).toUpperCase()}
                      </div>
                      <div>
                        {/* نام فارسی در بالا */}
                        <div className="text-sm font-bold text-main">
                          {faTitle}
                        </div>
                        {/* کد نماد انگلیسی در پایین */}
                        <div className="text-xs text-dim uppercase">
                          {key}
                        </div>
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-extrabold text-main">
                        {Number(amount).toLocaleString("fa-IR")}
                      </div>
                      <div className="text-xs text-dim">واحد</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
