import { useContext, useState } from "react";
import { WalletContext } from "../Contexes/WalletContext";
import { Trash2 } from "lucide-react";

export default function History() {
  const { state, dispatch } = useContext(WalletContext);
  const { transactions } = state;

  const [filter, setFilter] = useState("all");

  const filteredTransactions = transactions.filter((item) => {
    if (filter === "all") return true;
    return item.type === filter;
  });

  return (
    <div className="flex flex-col gap-4 mt-6">
      <h2 className="mx-auto text-xl font-bold">تاریخچه تراکنش‌ها</h2>

      <div className="flex justify-center gap-2 my-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            filter === "all"
              ? "bg-primary text-white shadow-md"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          همه
        </button>

        <button
          type="button"
          onClick={() => setFilter("income")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            filter === "income"
              ? "bg-profit text-white shadow-md"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          درآمد
        </button>

        <button
          type="button"
          onClick={() => setFilter("expense")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            filter === "expense"
              ? "bg-loss text-white shadow-md"
              : "bg-card text-muted-foreground hover:bg-muted"
          }`}
        >
          هزینه
        </button>
      </div>

      {filteredTransactions.length === 0 ? (
        <p className="text-center mt-12 text-muted-foreground">
          {transactions.length === 0
            ? "هیچ تراکنشی ثبت نشده است"
            : "تراکنشی با این فیلتر پیدا نشد"}
        </p>
      ) : (
        filteredTransactions.map((item) => {
          const isIncome = item.type === "income";

          return (
            <div
              key={item.id}
              className="flex w-full p-4 justify-between items-center rounded-2xl bg-card shadow-2xs"
            >
              <span>{item.title}</span>
              <span>{item.amount}</span>

              <span className={isIncome ? "text-profit" : "text-loss"}>
                {isIncome ? "درآمد" : "هزینه"}
              </span>

              <button
                type="button"
                onClick={() =>
                  dispatch({
                    type: "DELETE_TRANSACTION",
                    payload: item.id,
                  })
                }
                className="text-muted-foreground hover:text-loss transition-colors"
                aria-label="حذف تراکنش"
              >
                <Trash2 size={20} />
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}
