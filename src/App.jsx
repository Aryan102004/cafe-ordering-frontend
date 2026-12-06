import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";

import Start from "./pages/Start";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FoodList from "./pages/FoodList";
import AdminPanel from "./pages/AdminPanel";
import AdminRoute from "./components/AdminRoute";
import OrderSuccess from "./pages/OrderSuccess";
import Header from "./components/Header"; // 🔥 NEW HERO HEADER

function App() {
  const role = localStorage.getItem("role");
  const userName = localStorage.getItem("userName");

  // 🌙 Load saved theme
  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.body.classList.add("dark");
    }
  }, []);

  const toggleDarkMode = () => {
    document.body.classList.toggle("dark");
    localStorage.setItem(
      "theme",
      document.body.classList.contains("dark") ? "dark" : "light"
    );
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <BrowserRouter>
      {/* 🔔 Toasts */}
      <Toaster position="top-right" />

      {/* 🧭 NAVBAR */}
      {role && (
        <nav className="navbar">
          <div className="nav-left">
            <div className="brand-wrapper">
              {/* ☕ Steam Animation */}
              <div className="steam">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="brand-row">
                <span className="brand-icon">☕</span>
                <span className="brand-name typing">
                  Malti Cafe <span>& Icecreams</span>
                </span>
              </div>
            </div>
          </div>

          <div className="nav-right">
            <span className="username">{userName}</span>

            <button className="theme-btn" onClick={toggleDarkMode}>
              🌙
            </button>

            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </nav>
      )}

      {/* 🌟 HERO / HEAD SECTION */}
      {role && window.location.pathname === "/menu" && <Header />}


      {/* 🚦 ROUTES */}
      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/menu" element={<FoodList />} />
        <Route path="/success" element={<OrderSuccess />} />

        {/* 🔐 ADMIN ONLY */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
