import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import { getCurrentUser } from "./services/api";
import History from "./pages/History";
import Notes from "./pages/Notes";
import Pricing from "./pages/pricing";
import PaymentSuccess from "./pages/paymentSuccess";
import PaymentFailed from "./pages/paymentFailed";

export const serverUrl = "https://one-examnotesaiserver-xzng.onrender.com";

function App() {
  const dispatch = useDispatch();
  const [authLoaded, setAuthLoaded] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      await getCurrentUser(dispatch);
      setAuthLoaded(true);
    };

    loadUser();
  }, [dispatch]);

  const { userData } = useSelector((state) => state.user);
  

  if (!authLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading your session...
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={userData ? <Home /> : <Navigate to="/auth" replace />}
        />

        <Route
          path="/auth"
          element={userData ? <Navigate to="/" replace /> : <Auth />}
        />

        <Route
          path="/history"
          element={userData ? <History /> : <Navigate to="/auth" replace />}
        />

        <Route
          path="/notes"
          element={userData ? <Notes /> : <Navigate to="/auth" replace />}
        />

        <Route
          path="/pricing"
          element={userData ? <Pricing /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/payment-success"
          element={<PaymentSuccess />}
        />
        <Route
          path="/payment-failed"
          element={<PaymentFailed />}
        />
      </Routes>
    </>
  );
}

export default App;
