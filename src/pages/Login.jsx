import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const response = await api.post("/api/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = response.data || {};

      if (!token || !user?.role) {
        throw new Error("The server returned an incomplete login response.");
      }

      // Replace any previous account details with the newly authenticated user.
      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("userName", user.name || "Customer");

      // Notify App.jsx so the navbar updates immediately.
      window.dispatchEvent(new Event("cafe-auth-change"));

      toast.success(`Welcome${user.name ? `, ${user.name}` : " back"}!`);
      navigate(user.role === "admin" ? "/admin" : "/menu", { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Cannot connect to the server. Make sure the backend is running."
          : error.message || "Login failed. Please try again.");
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-scene">
      <section className="auth-brand-card auth-form-card">
        <Link to="/" className="auth-back-link">
          ← Back to home
        </Link>

        <div className="auth-form-heading">
          <span className="auth-brand-icon" aria-hidden="true">
            ☕
          </span>
          <p className="auth-kicker">MALTI CAFE &amp; ICECREAMS</p>
          <h1>Welcome back</h1>
          <p>Login to continue to your favourite treats.</p>
        </div>

        <form className="auth-form" onSubmit={handleLogin}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button
            className="btn-primary auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          New to Malti Cafe? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
