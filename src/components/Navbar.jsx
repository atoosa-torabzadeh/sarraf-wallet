import { useState, useContext } from "react";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useTheme } from "../Contexes/ThemeProvider";
import { Link } from "react-router-dom";
import { WalletContext } from "../Contexes/WalletContext";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { dispatch } = useContext(WalletContext);
  const [isOpen, setIsOpen] = useState(false);

  // تابع برای بستن منو بعد از کلیک روی هر لینک
  const closeMenu = () => setIsOpen(false);

  return (
    <nav dir="rtl" className="w-full bg-card border-b border-line relative z-50">
      <div className="mx-auto flex w-full items-center justify-between px-4 py-3 sm:px-6">
        
        {/* سمت راست: دکمه همبرگر (فقط موبایل) + لوگو */}
        <div className="flex items-center gap-3">
          {/* دکمه باز و بسته کردن منو در موبایل */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-xl border border-line md:hidden hover:opacity-80 transition text-main"
            aria-label="منو"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" onClick={closeMenu} className="shrink-0 flex items-center">
            <img
              src="/images/saraf-logo.png"
              alt="لوگوی صراف"
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          {/* لینک‌های منو در حالت دسکتاپ (md به بالا) */}
          <div className="hidden md:flex items-center gap-x-5 text-sm lg:text-base pr-4">
            <Link className="whitespace-nowrap hover:text-brand transition" to="/market">
              خرید ارز و سکه
            </Link>
            <Link className="whitespace-nowrap hover:text-brand transition" to="/wallet">
              کیف پول
            </Link>
            <Link className="whitespace-nowrap hover:text-brand transition" to="/dashboard">
              داشبورد
            </Link>
            <Link className="whitespace-nowrap hover:text-brand transition" to="/history">
              تاریخچه تراکنش
            </Link>
            <Link className="whitespace-nowrap hover:text-brand transition" to="/transaction">
              افزودن تراکنش
            </Link>
            <Link className="whitespace-nowrap hover:text-brand transition" to="/setting">
              تنظیمات
            </Link>
          </div>
        </div>

        {/* سمت چپ: دکمه‌های تم و خروج */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 rounded-xl border border-line bg-muted px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm transition hover:opacity-80 text-main"
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
            <span className="hidden sm:inline">
              {theme === "light" ? "حالت تاریک" : "حالت روشن"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: "LOGOUT" })}
            className="rounded-xl bg-profit px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm text-white transition hover:opacity-80 cursor-pointer"
          >
            خروج
          </button>
        </div>
      </div>

      {/* منوی کشویی مخصوص موبایل (وقتی isOpen روشن است) */}
      {isOpen && (
        <div className="md:hidden border-t border-line bg-card px-4 py-4 space-y-3 shadow-xl">
          <div className="flex flex-col space-y-2 text-sm font-medium">
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/market"
            >
              خرید ارز و سکه
            </Link>
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/wallet"
            >
              کیف پول
            </Link>
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/dashboard"
            >
              داشبورد
            </Link>
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/history"
            >
              تاریخچه تراکنش
            </Link>
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/transaction"
            >
              افزودن تراکنش
            </Link>
            <Link
              onClick={closeMenu}
              className="p-2 rounded-lg hover:bg-muted transition"
              to="/setting"
            >
              تنظیمات
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
