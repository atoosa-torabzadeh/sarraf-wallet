import React, { useState, useEffect, useContext } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import MarketApi from "../api/marketApi";
import {
  Wallet as WalletIcon,
  ArrowDownLeft,
  Coins,
  CreditCard,
  TrendingUp,
  X,
  CheckCircle2,
} from "lucide-react";

export default function Wallet() {
  const { state, dispatch } = useContext(WalletContext);

  const [chargeAmount, setChargeAmount] = useState("");
  const [marketData, setMarketData] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  // استیت‌های مربوط به مودال فروش آنی
  const [sellingAsset, setSellingAsset] = useState(null);
  const [sellPercent, setSellPercent] = useState(25);
  const [sellError, setSellError] = useState("");

  // دریافت اطلاعات بازار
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

  // نام فارسی ارز
  const getPersianName = (key) => {
    if (!key) return "";
    if (key === "IRT") return "تومان";
    const found = marketData.find((item) => item.symbol === key);
    return found?.name_fa || key;
  };

  // دریافت قیمت ارز به تومان از داده‌های بازار
  const getAssetPrice = (key) => {
    const found = marketData.find((item) => item.symbol === key);
    return Number(found?.price_irt ?? found?.price ?? found?.irt_price) || 0;
  };

  // بررسی سکه بودن دارایی
  const isCoinAsset = (key) => {
    if (!key) return false;
    const upperKey = key.toUpperCase();
    const faName = getPersianName(key);
    return (
      upperKey.includes("COIN") ||
      upperKey.includes("SEKE") ||
      faName.includes("سکه")
    );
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

  // لیست دارایی‌های دارای موجودی
  const assetList = Object.entries(balances).filter(
    ([key, val]) => key !== "IRT" && Number(val) > 0
  );

  // محاسبات فروش آنی بر اساس درصد با جلوگیری از اعشاری شدن سکه
  const selectedBalance = sellingAsset ? Number(balances[sellingAsset]) || 0 : 0;
  const isCoin = isCoinAsset(sellingAsset);

  const calculateAmount = () => {
    if (selectedBalance <= 0) return 0;
    const raw = selectedBalance * (sellPercent / 100);

    if (isCoin) {
      if (sellPercent === 100) return selectedBalance;
      const floored = Math.floor(raw);
      return Math.max(floored, 1);
    }

    return parseFloat(raw.toFixed(4));
  };

  const selectedAmount = calculateAmount();
  const selectedPrice = sellingAsset ? getAssetPrice(sellingAsset) : 0;
  const sellValueIrt = Math.round(selectedAmount * selectedPrice);

  const openSellDialog = (key) => {
    setSellingAsset(key);
    setSellPercent(25);
    setSellError("");
  };

  const closeSellDialog = () => {
    setSellingAsset(null);
    setSellError("");
  };

  // ثبت نهایی فروش با استفاده از SELL_CURRENCY موجود در کانتکست
  const handleSell = () => {
    if (!sellingAsset || selectedAmount <= 0) {
      setSellError("مقدار فروش معتبر نیست.");
      return;
    }

    if (selectedPrice <= 0) {
      setSellError("قیمت لحظه‌ای این دارایی در دسترس نیست.");
      return;
    }

    if (selectedAmount > selectedBalance) {
      setSellError("موجودی شما کافی نیست.");
      return;
    }

    dispatch({
      type: "SELL_CURRENCY",
      payload: {
        currency: sellingAsset,
        amount: selectedAmount,
        totalIncome: sellValueIrt,
      },
    });

    closeSellDialog();
  };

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

      {/* بخش فرم شارژ و دارایی‌ها */}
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

        {/* لیست دارایی‌ها */}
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
                    className="p-4 rounded-2xl border border-line bg-muted flex flex-col justify-between gap-3 hover:border-primary transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-card text-brand flex items-center justify-center font-bold text-sm border border-line">
                          {key.substring(0, 3).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-main">
                            {faTitle}
                          </div>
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

                    {/* دکمه فروش آنی */}
                    <button
                      type="button"
                      onClick={() => openSellDialog(key)}
                      className="w-full mt-2 py-2 rounded-xl bg-card hover:bg-danger hover:text-white border border-line text-xs font-bold text-main transition cursor-pointer"
                    >
                      فروش آنی
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* پنجره مودال فروش آنی */}
      {sellingAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeSellDialog}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border border-line bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-main">
                فروش آنی {getPersianName(sellingAsset)} ({sellingAsset})
              </h3>
              <button
                type="button"
                onClick={closeSellDialog}
                className="p-1 rounded-xl text-dim hover:bg-muted transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-dim mb-4">
              موجودی در دسترس:{" "}
              <span className="font-bold text-main">
                {selectedBalance.toLocaleString("fa-IR")}
              </span>{" "}
              واحد
            </p>

            {/* دکمه‌های درصد فروش */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[25, 50, 75, 100].map((percent) => (
                <button
                  key={percent}
                  type="button"
                  onClick={() => {
                    setSellPercent(percent);
                    if (sellError) setSellError("");
                  }}
                  className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    sellPercent === percent
                      ? "bg-primary border-primary text-white"
                      : "bg-muted border-line text-main hover:border-primary"
                  }`}
                >
                  {percent === 100 ? "کل دارایی" : `${percent}٪`}
                </button>
              ))}
            </div>

            {/* پیش‌نمایش جزئیات معامله */}
            <div className="rounded-2xl bg-muted border border-line p-3 space-y-2 text-xs">
              <div className="flex justify-between items-center text-dim">
                <span>مقدار کسر از دارایی:</span>
                <span className="font-bold text-main">
                  {selectedAmount.toLocaleString("fa-IR")} واحد
                </span>
              </div>
              <div className="flex justify-between items-center text-dim">
                <span>مبلغ واریزی به کیف پول:</span>
                <span className="font-bold text-success text-sm">
                  {sellValueIrt.toLocaleString("fa-IR")} تومان
                </span>
              </div>
            </div>

            {sellError && (
              <p className="text-danger text-xs mt-3 font-medium">
                {sellError}
              </p>
            )}

            {/* دکمه تایید */}
            <button
              type="button"
              onClick={handleSell}
              className="w-full mt-5 flex items-center justify-center gap-2 py-3 rounded-2xl bg-danger hover:opacity-90 text-white font-bold text-sm transition shadow-lg cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>تأیید و دریافت تومان</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
