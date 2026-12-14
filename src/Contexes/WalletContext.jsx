import { createContext, useReducer } from "react";

export const WalletContext = createContext();

const initialState = {
  registeredUser: null,
  isLoggedIn: false,
  balances: {
    IRT: 0,
    USD: 0,
    EUR: 0,
  },
  transactions: [],
  monthlyBudget: 0,
  currency: "IRT",
};

// خواندن اطلاعات قبلی از localStorage
const getInitialData = () => {
  try {
    const saved = localStorage.getItem("setData");

    if (!saved) {
      return initialState;
    }

    const parsedData = JSON.parse(saved);

    return {
      ...initialState,
      ...parsedData,
      registeredUser: parsedData.registeredUser || null,
      // اگر قبلاً لاگین بوده مقدارش حفظ شود:
      isLoggedIn: Boolean(parsedData.isLoggedIn),
      balances: {
        ...initialState.balances,
        ...(parsedData.balances || {}),
      },
      transactions: Array.isArray(parsedData.transactions)
        ? parsedData.transactions
        : [],
    };
  } catch {
    return initialState;
  }
};

function WalletReducer(state, action) {
  let updatedState;

  switch (action.type) {
    // شارژ کیف پول: افزایش موجودی تومان
    case "ADD_BALANCE": {
      const currentIRT = Number(state.balances?.IRT) || 0;
      const amount = Number(action.payload) || 0;

      updatedState = {
        ...state,
        balances: {
          ...state.balances,
          IRT: currentIRT + amount,
        },
      };
      break;
    }

    // خرید ارز: کسر تومان و افزایش موجودی ارز انتخاب‌شده
    case "BUY_CURRENCY": {
      const { currency, amount, totalCost } = action.payload;

      const currentIRT = Number(state.balances?.IRT) || 0;
      const currentCurrency = Number(state.balances?.[currency]) || 0;

      const cost = Number(totalCost) || 0;
      const currencyAmount = Number(amount) || 0;

      // جلوگیری از خرید نامعتبر یا منفی شدن موجودی
      if (cost <= 0 || currencyAmount <= 0 || currentIRT < cost) {
        return state;
      }

      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      const newTransaction = {
        id: Date.now(),
        title: `خرید ${currency}`,
        amount: cost,
        currencyAmount: currencyAmount,
        currencySymbol: currency,
        type: "buy",
        category: "خرید ارز",
        date: new Date().toLocaleDateString("fa-IR"),
      };

      updatedState = {
        ...state,

        balances: {
          ...state.balances,
          IRT: currentIRT - cost,
          [currency]: currentCurrency + currencyAmount,
        },

        transactions: [newTransaction, ...transactions],
      };

      break;
    }

    // افزودن تراکنش جدید
    case "ADD_TRANSACTION": {
      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      updatedState = {
        ...state,
        transactions: [...transactions, action.payload],
      };
      break;
    }

    // حذف تراکنش با شناسه و بازگرداندن اثر مالی
    // حذف تراکنش با شناسه و به‌روزرسانی دقیق دارایی‌ها
    case "DELETE_TRANSACTION": {
      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      const targetTransaction = transactions.find(
        (item) => item.id === action.payload,
      );

      if (!targetTransaction) {
        return state;
      }

      // ۱. حذف تراکنش از لیست
      const remainingTransactions = transactions.filter(
        (item) => item.id !== action.payload,
      );

      let newBalances = { ...state.balances };
      const currentIRT = Number(state.balances?.IRT) || 0;
      const amount = Number(targetTransaction.amount) || 0;

      // ۲. برگرداندن پول تومان بر اساس نوع تراکنش
      if (
        targetTransaction.type === "buy" ||
        targetTransaction.type === "expense"
      ) {
        newBalances.IRT = currentIRT + amount;
      } else if (targetTransaction.type === "income") {
        newBalances.IRT = Math.max(0, currentIRT - amount);
      }

      // ۳. اگر خرید بود: مقدار آن ارز را دقیقاً بر اساس خرید‌های باقی‌مانده محاسبه کن
      // اگر تراکنش دیگری از این ارز نبود، موجودی‌اش دقیقاً صفر می‌شود
      if (
        targetTransaction.type === "buy" &&
        targetTransaction.currencySymbol
      ) {
        const symbol = targetTransaction.currencySymbol;

        const totalRemainingCurrency = remainingTransactions
          .filter((t) => t.type === "buy" && t.currencySymbol === symbol)
          .reduce((sum, t) => sum + (Number(t.currencyAmount) || 0), 0);

        newBalances[symbol] = totalRemainingCurrency;
      }

      updatedState = {
        ...state,
        balances: newBalances,
        transactions: remainingTransactions,
      };
      break;
    }

    case "SET_CURRENCY": {
      updatedState = {
        ...state,
        currency: action.payload,
      };
      break;
    }
    case "LOGIN": {
      updatedState = {
        ...state,
        isLoggedIn: true,
      };
      break;
    }

    case "REGISTER": {
      updatedState = {
        ...state,
        registeredUser: action.payload,
        isLoggedIn: true,
      };
      break;
    }

    case "LOGOUT": {
      updatedState = {
        ...state,
        isLoggedIn: false,
      };
      break;
    }
    case "SET_BUDGET": {
      const budget = Number(action.payload);

      updatedState = {
        ...state,
        monthlyBudget: Number.isFinite(budget) && budget > 0 ? budget : 0,
      };
      break;
    }

    default:
      return state;
  }

  // ذخیرهٔ state کامل تا موجودی‌ها و تراکنش‌ها با هم حفظ شوند
  try {
    localStorage.setItem("setData", JSON.stringify(updatedState));
  } catch (error) {
    console.error("ذخیره اطلاعات کیف پول ناموفق بود:", error);
  }

  return updatedState;
}

export default function WalletProvider({ children }) {
  const [state, dispatch] = useReducer(
    WalletReducer,
    initialState,
    getInitialData,
  );

  return (
    <WalletContext.Provider value={{ state, dispatch }}>
      {children}
    </WalletContext.Provider>
  );
}
