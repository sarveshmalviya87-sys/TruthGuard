
import { Link } from "react-router-dom";

function Login() {
  return (
    <main className="standalone-page login-page">
      <div className="login-card">
        <div className="mini-logo">T</div>

        <span className="section-label">WELCOME BACK</span>

        <h1>
          Login to <span className="gold-text">TruthGuard</span>
        </h1>

        <p>
          Access your account and keep track of your news analyses.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            alert("Authentication will be connected in a later step.");
          }}
        >
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            required
          />

          <button className="primary-button login-button" type="submit">
            Login <span>→</span>
          </button>
        </form>

        <p className="login-note">
          Authentication is not connected yet.
        </p>

        <Link to="/" className="back-link">
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}

export default Login;