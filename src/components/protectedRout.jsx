import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom"; // Outlet را اضافه کردیم
import { WalletContext } from "../Contexes/WalletContext";

export default function ProtectedRoute() {
  const { state } = useContext(WalletContext);

 
  if (!state.isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  
  return <Outlet />;
}
