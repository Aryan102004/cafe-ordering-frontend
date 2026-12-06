import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await api.post("/api/auth/register", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
      });
      toast.success("Your account has been created. Please log in.");
      navigate("/login", { replace: true });
    } catch (error) {
      const message = error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? "Cannot connect to the server. Make sure the backend is running."
          : "Registration failed. Please try again.");
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-scene auth-scene-register">
      <section className="auth-brand-card auth-form-card auth-register-card">
        <Link to="/" className="auth-back-link">← Back to home</Link>
        <div className="auth-form-heading">
          <span className="auth-brand-icon" aria-hidden="true">☕</span>
          <p className="auth-kicker">MALTI CAFE &amp; ICECREAMS</p>
          <h1>Create your account</h1>
          <p>Join us and make your next cafe visit easier.</p>
        </div>

        <form className="auth-form" onSubmit={handleRegister}>
          <label htmlFor="register-name">Full name</label>
          <input id="register-name" name="name" placeholder="Your name" autoComplete="name" required value={form.name} onChange={handleChange} />
          <label htmlFor="register-email">Email address</label>
          <input id="register-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required value={form.email} onChange={handleChange} />
          <label htmlFor="register-password">Password</label>
          <input id="register-password" name="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required value={form.password} onChange={handleChange} />
          <label htmlFor="register-phone">Phone number <span>(optional)</span></label>
          <input id="register-phone" name="phone" type="tel" placeholder="Your phone number" autoComplete="tel" value={form.phone} onChange={handleChange} />
          <label htmlFor="register-address">Address <span>(optional)</span></label>
          <textarea id="register-address" name="address" placeholder="Your delivery address" autoComplete="street-address" rows={2} value={form.address} onChange={handleChange} />
          <button className="btn-primary auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </main>
  );
}

export default Register;
