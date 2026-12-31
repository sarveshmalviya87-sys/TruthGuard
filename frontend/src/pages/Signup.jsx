import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(event) {
    event.preventDefault();
    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Registration successful! Go back to Login.");
      }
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
            <span className="auth-eyebrow">CREATE ACCOUNT</span>

            <h2>Create Your Account</h2>
            <p className="auth-description">
              Join TruthGuard today
            </p>

            <form onSubmit={handleSignup} className="auth-form">
              <label htmlFor="name">Full Name</label>
              <div className="auth-input-wrap">
                <span>♙</span>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </div>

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
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>

              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="auth-input-wrap">
                <span>♙</span>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
              </div>

              <button
                className="auth-submit-button"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Sign Up"}
                <span>→</span>
              </button>
            </form>

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/login">Sign In</Link>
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

export default Signup;