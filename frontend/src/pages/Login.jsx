import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("Login successful!");
      navigate("/dashboard");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-container">
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <div className="auth-shield">✓</div>
            <h1>TruthGuard</h1>
            <p>Verify · Analyze · Stay Informed</p>
          </div>

          <div className="auth-globe">
            <span>🌐</span>
          </div>
          <div className="auth-decoration auth-decoration-one" />
          <div className="auth-decoration auth-decoration-two" />
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-content">
            <span className="auth-eyebrow">WELCOME BACK</span>

            <h2>Welcome Back!</h2>
            <p className="auth-description">
              Sign in to your account
            </p>

            <form onSubmit={handleLogin} className="auth-form">
              <label htmlFor="email">Email Address</label>
              <div className="auth-input-wrap">
                <span>✉</span>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <label htmlFor="password">Password</label>
              <div className="auth-input-wrap">
                <span>♙</span>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <button
                className="auth-submit-button"
                type="submit"
                disabled={loading}
              >
                {loading ? "Signing In..." : "Sign In"}
                <span>→</span>
              </button>
            </form>

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <p className="auth-switch">
              Don't have an account?{" "}
              <Link to="/signup">Sign Up</Link>
            </p>

            <Link to="/" className="auth-back-link">
              ← Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;