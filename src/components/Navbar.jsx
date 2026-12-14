import { Moon, Sun } from "lucide-react";
import { useTheme } from "../Contexes/ThemeProvider";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { WalletContext } from "../Contexes/WalletContext";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { state, dispatch } = useContext(WalletContext);

  return (
    <nav dir="rtl" className="w-full bg-card">
      {/* ردیف لوگو، منو و دکمه‌ها */}
      <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* سمت راست: لوگو و منو */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link to="/" className="shrink-0">
            <img
              src="/images/saraf-logo.png"
              alt="لوگوی صراف"
              className="h-12 w-auto sm:h-14"
            />
          </Link>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:text-base">
            <Link className="whitespace-nowrap hover:text-brand" to="/market">
             خرید ارز و سکه
            </Link>
            <Link className="whitespace-nowrap hover:text-brand" to="/wallet">
              کیف پول
            </Link>

            <Link className="whitespace-nowrap hover:text-brand" to="/dashboard">
              داشبورد
            </Link>

            <Link className="whitespace-nowrap hover:text-brand" to="/history">
              تاریخچه تراکنش
            </Link>

            <Link className="whitespace-nowrap hover:text-brand" to="/transaction">
              افزودن تراکنش
            </Link>

            <Link className="whitespace-nowrap hover:text-brand" to="/setting">
              تنظیمات
            </Link>
          </div>
        </div>

        {/* سمت چپ: دکمه‌های تغییر تم و خروج */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 rounded-xl border border-line bg-muted px-3 py-2 text-sm transition hover:opacity-80"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            <span>
              {theme === "light" ? "حالت تاریک" : "حالت روشن"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: "LOGOUT" })}
            className="rounded-xl bg-profit px-3 py-2 text-sm text-white transition hover:opacity-80"
          >
            خروج از حساب
          </button>
        </div>
      </div>
    </nav>
  );
}
