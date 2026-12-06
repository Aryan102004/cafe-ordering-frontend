import { Link } from "react-router-dom";

function Start() {
  return (
    <main className="auth-scene start-container">
      <section className="auth-brand-card start-card">
        <div className="auth-brand">
          <span className="auth-brand-icon" aria-hidden="true">☕</span>
          <p className="auth-kicker">WELCOME TO</p>
          <h1 className="start-title">Malti Cafe <span>&amp; Icecreams</span></h1>
          <p className="auth-tagline">A little comfort in every cup.</p>
        </div>
        <div className="start-actions">
          <Link to="/login" className="btn-primary start-action">Login</Link>
          <Link to="/register" className="btn-secondary start-action">Create Account</Link>
        </div>
      </section>
    </main>
  );
}

export default Start;
