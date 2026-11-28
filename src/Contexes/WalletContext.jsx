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

      updatedState = {
        ...state,
        balances: {
          ...state.balances,
          IRT: currentIRT - Number(totalCost),
          [currency]: currentCurrency + Number(amount),
        },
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

    // حذف تراکنش با شناسه
    case "DELETE_TRANSACTION": {
      const transactions = Array.isArray(state.transactions)
        ? state.transactions
        : [];

      updatedState = {
        ...state,
        transactions: transactions.filter((item) => item.id !== action.payload),
      };
      break;
    }
    case "SET_BUDGET": {
      updatedState = {
        ...state,
        monthlyBudget: Number(action.payload) || 0,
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
