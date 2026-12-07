import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { Toaster } from "react-hot-toast";

import Start from "./pages/Start";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FoodList from "./pages/Foodlist";
import AdminPanel from "./pages/AdminPanel";
import AdminRoute from "./components/AdminRoute";
import OrderSuccess from "./pages/OrderSuccess";
import Header from "./components/Header";

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  const [auth, setAuth] = useState(() => ({
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role"),
    userName: localStorage.getItem("userName"),
  }));

  const { token, role, userName } = auth;

  // Update the displayed account when login/logout changes browser storage.
  useEffect(() => {
    const updateAuth = () => {
      setAuth({
        token: localStorage.getItem("token"),
        role: localStorage.getItem("role"),
        userName: localStorage.getItem("userName"),
      });
    };

    window.addEventListener("cafe-auth-change", updateAuth);
    window.addEventListener("storage", updateAuth);

    return () => {
      window.removeEventListener("cafe-auth-change", updateAuth);
      window.removeEventListener("storage", updateAuth);
    };
  }, []);

  // Keep the selected theme in React state and persist it across refreshes.
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleDarkMode = () => {
    setTheme((previousTheme) =>
      previousTheme === "dark" ? "light" : "dark"
    );
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userName");
    setAuth({ token: null, role: null, userName: null });
    window.dispatchEvent(new Event("cafe-auth-change"));
    navigate("/", { replace: true });
  };

  const authenticated = Boolean(token && role);
  const showNavbar =
    authenticated &&
    ["/menu", "/admin", "/success"].includes(location.pathname);

  return (
    <>
      <Toaster position="top-right" />

      {showNavbar && (
        <nav className="navbar">
          <div className="nav-left">
            <div className="brand-wrapper">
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
            {role === "admin" && (
              <Link to="/admin" className="admin-btn">
                Admin Panel
              </Link>
            )}

            <span className="username">{userName || "Customer"}</span>

            <button
              className="theme-btn"
              onClick={toggleDarkMode}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </nav>
      )}

      {authenticated && location.pathname === "/menu" && <Header />}

      <Routes>
        <Route path="/" element={<Start />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/menu" element={<FoodList />} />
        <Route path="/success" element={<OrderSuccess />} />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
