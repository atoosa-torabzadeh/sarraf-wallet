import "./App.css";
import { BrowserRouter, Route, Routes, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./components/Login";
import Dashboard from "./pages/Dashboard";
import AddTransaction from "./pages/AddTransactions";
import History from "./pages/History";
import Wallet from "./pages/wallet";
import Setting from "./pages/Setting";
import ProtectedRoute from "./components/protectedRout";
import CurrencyDetail from "./pages/currencyDetail";
import Market from "./pages/market";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-app text-main transition-colors duration-300">
        <Routes>
          {/* صفحهٔ ورود */}
          <Route path="/" element={<Login />} />

          {/* مسیرهای محافظت‌شده */}
          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <>
                  <Navbar />
                  <Outlet />
                </>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/transaction" element={<AddTransaction />} />
              <Route path="/history" element={<History />} />
              <Route path="/setting" element={<Setting />} />
              <Route path="/market" element={<Market/>} /> 
              <Route path="/market/:currency" element={<CurrencyDetail />} />
            </Route>
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
