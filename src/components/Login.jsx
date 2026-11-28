import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WalletContext } from "../Contexes/WalletContext";

export default function Auth() {
  const { state, dispatch } = useContext(WalletContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError("ایمیل و رمز عبور الزامی هستند.");
      return;
    }

    if (isRegister) {
      if (!name.trim()) {
        setError("نام الزامی است.");
        return;
      }

      if (password.length < 8) {
        setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        return;
      }

      const userData = {
        name: name.trim(),
        email: cleanEmail,
        password,
      };

      dispatch({ type: "REGISTER", payload: userData });
      navigate("/dashboard");
      return;
    }

    const savedUser = state.registeredUser;

    if (
      savedUser &&
      savedUser.email === cleanEmail &&
      savedUser.password === password
    ) {
      dispatch({ type: "LOGIN", payload: savedUser });
      navigate("/dashboard");
    } else {
      setError("اطلاعات واردشده صحیح نیست یا هنوز ثبت‌نام نکرده‌اید.");
    }
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-app px-4 py-10 flex items-center justify-center"
    >
      <section className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-lg shadow-slate-200/60 sm:p-8">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-2xl font-bold text-brand">
            صراف
          </div>

          <h1 className="text-2xl font-bold text-main">
            {isRegister ? "ساخت حساب کاربری" : "ورود به حساب"}
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm font-medium text-main">
                نام و نام خانوادگی
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-xl border border-line bg-card px-4 py-3"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-main">
              ایمیل
            </label>

            <input
              type="email"
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-line bg-card px-4 py-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-main">
              رمز عبور
            </label>

            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="حداقل ۸ کاراکتر"
              className="w-full rounded-xl border border-line bg-card px-4 py-3"
            />
          </div>

          {error && (
            <p className="text-center text-sm text-danger">{error}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white"
          >
            {isRegister ? "ایجاد حساب کاربری" : "ورود به حساب"}
          </button>

          <p className="mt-4 text-center text-sm text-dim">
            {isRegister
              ? "قبلاً ثبت‌نام کرده‌اید؟ "
              : "هنوز ثبت‌نام نکرده‌اید؟ "}

            <button
              type="button"
              className="font-bold text-brand"
              onClick={() => {
                setError("");
                setIsRegister((current) => !current);
              }}
            >
              {isRegister ? "ورود" : "ثبت‌نام"}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
