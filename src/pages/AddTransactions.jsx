import { useContext, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import { useNavigate } from "react-router-dom";
export default function AddTransaction() {
  const { dispatch } = useContext(WalletContext);
  const [type, setType] = useState("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  function clickHandler(e) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !amount.trim()) {
      setError("مبلغ تراکنش یا عنوان تراکنش خالی هست");
      return;
    }
    if (!/^\d+(\.\d+)?$/.test(amount) || Number(amount) <= 0) {
      setError("مبلغ باید عددی بزرگ‌تر از صفر باشد");
      return;
    }
    dispatch({
      type: "ADD_TRANSACTION",
      payload: {
        id: Date.now(),
        type,
        title: title.trim(),
        amount: Number(amount),
        date: new Date().toLocaleDateString("fa-IR"),
      },
    });
    console.log("تراکنش ارسال‌شده:", {
      type,
      title: title.trim(),
      amount: Number(amount),
    });

    setTitle("");
    setAmount("");
    navigate("/history");
  }
  return (
    <main>
      <div className="w-full min-h-24 mt-8 p-4 *:text-xl *:text-main *:text-center *:p-4">
        <p>کاربر گرامی به بخش افزودن تراکنش جدید اپلیکیشن صراف خوش امدید</p>
      </div>
      <section className="max-w-xl w-full bg-card mx-auto shadow-main shadow-2xl rounded-3xl *:text-center">
        <p className="w-full p-4">افزودن تراکنش جدید</p>
        <div className="grid grid-cols-2 gap-4 p-8 *:p-6 *:border  *:rounded-3xl *:w-full mt-8">
          <button
            type="button"
            className={
              type === "expense" ? "bg-loss" : "bg-muted hover:bg-danger"
            }
            onClick={() => setType("expense")}
          >
            هزینه
          </button>

          <button
            type="button"
            className={
              type === "income" ? "bg-profit" : "bg-muted hover:bg-success"
            }
            onClick={() => setType("income")}
          >
            درآمد
          </button>
        </div>
        <form action="" onSubmit={clickHandler}>
          <div className="w-full p-4 *:p-4">
            <div>
              <label className="p-4" htmlFor="title">
                عنوان تراکنش
              </label>
              <input
                className="border p-2 rounded-2xl"
                type="text"
                name="nameTransAction"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="p-4" htmlFor="amount">
                مبلغ تراکنش
              </label>
              <input
                className="border p-2 rounded-2xl"
                type="text"
                name="amountTransActions"
                id="amount"
                value={amount}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.startsWith("0")) {
                    setError("مبلغ تراکنش نمی‌تواند با صفر شروع شود");
                    return;
                  }

                  if (/^\d*\.?\d*$/.test(value)) {
                    setAmount(value);
                  }
                }}
              />
            </div>
            {error && <p className="text-loss text-sm font-bold">{error}</p>}
            <button type="submit">ارسال اطلاعات</button>
          </div>
        </form>
      </section>
    </main>
  );
}
