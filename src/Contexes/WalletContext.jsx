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
    //فروش ارز:کسر موجودی ارز و افزایش موجودی تومان
    // فروش ارز: کسر موجودی ارز و افزایش موجودی تومان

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

    // حذف تراکنش با بازگرداندن اثر آن در بخش درست
    case "DELETE_TRANSACTION": {
      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      const targetTransaction = transactions.find(
        (item) => item.id === action.payload,
      );

      // اگر تراکنش پیدا نشد، هیچ تغییری نده
      if (!targetTransaction) {
        return state;
      }

      const amount = Number(targetTransaction.amount) || 0;
      const symbol = targetTransaction.currencySymbol;
      const currencyAmount = Number(targetTransaction.currencyAmount) || 0;

      // کپی موجودی‌ها؛ فقط خرید و فروش مجازند آن را تغییر دهند
      const newBalances = { ...state.balances };
      const currentIRT = Number(state.balances?.IRT) || 0;

      // حذف فروش: تومان دریافتی باید از کیف پول کم شود
      // و ارز فروخته‌شده به کیف برگردد
      if (targetTransaction.type === "sell") {
        if (currentIRT < amount) {
          return state;
        }

        newBalances.IRT = currentIRT - amount;

        if (symbol && currencyAmount > 0) {
          const currentCurrency = Number(newBalances[symbol]) || 0;
          newBalances[symbol] = currentCurrency + currencyAmount;
        }
      }

      // حذف خرید: تومان خرج‌شده به کیف برگردد
      // و ارز خریداری‌شده از کیف کم شود
      else if (targetTransaction.type === "buy") {
        const currentCurrency = Number(newBalances[symbol]) || 0;

        if (symbol && currentCurrency < currencyAmount) {
          return state;
        }

        newBalances.IRT = currentIRT + amount;

        if (symbol && currencyAmount > 0) {
          newBalances[symbol] = currentCurrency - currencyAmount;
        }
      }

      // برای income و expense موجودی کیف پول را تغییر نمی‌دهیم.
      // حذف از transactions کافی است؛ داشبورد از همان لیست محاسبه می‌شود.

      const remainingTransactions = transactions.filter(
        (item) => item.id !== action.payload,
      );

      updatedState = {
        ...state,
        balances: newBalances,
        transactions: remainingTransactions,
      };

      break;
    }
    // فروش ارز: کسر موجودی ارز و افزایش موجودی تومان
    case "SELL_CURRENCY": {
      const { currency, amount, totalIncome } = action.payload;

      const currentIRT = Number(state.balances?.IRT) || 0;
      const currentCurrency = Number(state.balances?.[currency]) || 0;

      const income = Number(totalIncome) || 0;
      const currencyAmount = Number(amount) || 0;

      // جلوگیری از فروش نامعتبر یا فروش بیش از موجودی ارز
      if (
        income <= 0 ||
        currencyAmount <= 0 ||
        currentCurrency < currencyAmount
      ) {
        return state;
      }

      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      const newTransaction = {
        id: Date.now(),
        title: `فروش ${currency}`,
        amount: income,
        currencyAmount: currencyAmount,
        currencySymbol: currency,
        type: "sell",
        category: "فروش ارز",
        date: new Date().toLocaleDateString("fa-IR"),
      };

      updatedState = {
        ...state,
        balances: {
          ...state.balances,
          IRT: currentIRT + income,
          [currency]: currentCurrency - currencyAmount,
        },
        transactions: [newTransaction, ...transactions],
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
