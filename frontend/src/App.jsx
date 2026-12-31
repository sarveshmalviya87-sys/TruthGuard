
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Analyzer from "./pages/Analyzer";
import ImageAnalyzer from "./pages/ImageAnalyzer";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Awareness from "./pages/Awareness";
import Conclusion from "./pages/Conclusion";

import { supabase } from "./supabaseClient";
import "./App.css";

// Protected Dashboard Route
function ProtectedRoute({ session, loading, children }) {
  if (loading) {
    return (
      <main className="placeholder-page">
        <p>Checking your account...</p>
      </main>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Profile Icon
function ProfileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="23"
      height="23"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  );
}

// Navigation Bar
function Navbar({ session, onLogout }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);

    try {
      const success = await onLogout();

      if (success) {
        setProfileOpen(false);
        navigate("/");
      }
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <span className="logo-icon">T</span>
        <span>
          Truth<span className="gold-text">Guard</span>
        </span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/analyze-text">Analyze Text</Link>
        <Link to="/analyze-image">Analyze Image</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/awareness">Awareness</Link>
        <Link to="/conclusion">Conclusion</Link>
      </div>

      <div className="nav-profile-wrap">
        <button
          type="button"
          className={`profile-trigger ${profileOpen ? "profile-active" : ""}`}
          onClick={() => setProfileOpen(!profileOpen)}
          aria-label="Open profile menu"
          aria-expanded={profileOpen}
          aria-haspopup="true"
        >
          <ProfileIcon />
        </button>

        {profileOpen && (
          <div className="profile-dropdown">
            {session ? (
              <>
                <div className="profile-dropdown-header">
                  <div className="profile-avatar">
                    <ProfileIcon />
                  </div>

                  <div className="profile-user-info">
                    <strong>My Account</strong>
                    <span>{session.user.email}</span>
                  </div>
                </div>

                <div className="profile-divider" />

                <Link
                  to="/dashboard"
                  className="profile-menu-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <span>▦</span> Dashboard
                </Link>

                <button
                  type="button"
                  className="profile-menu-item profile-logout"
                  onClick={logout}
                  disabled={loggingOut}
                >
                  <span>↪</span>
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <div className="profile-dropdown-header">
                  <div className="profile-avatar">
                    <ProfileIcon />
                  </div>

                  <div className="profile-user-info">
                    <strong>Welcome!</strong>
                    <span>Access your TruthGuard account</span>
                  </div>
                </div>

                <div className="profile-divider" />

                <Link
                  to="/login"
                  className="profile-menu-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <span>↗</span> Login
                </Link>

                <Link
                  to="/signup"
                  className="profile-menu-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <span>＋</span> Create Account
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

// Footer
function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="logo">
        <span className="logo-icon">T</span>
        <span>
          Truth<span className="gold-text">Guard</span>
        </span>
      </Link>

      <p>
        Helping people examine information with greater awareness.
      </p>

      <span className="copyright">
        © 2026 TruthGuard. Project under development.
      </span>
    </footer>
  );
}

// Main Application Content
function AppContent() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (mounted) {
        setSession(currentSession);
        setLoading(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error("Session error:", error.message);
      }

      setSession(data?.session ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      return false;
    }

    return true;
  }

  return (
    <div className="app">
      <Navbar session={session} onLogout={handleLogout} />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/analyze-text" element={<Analyzer />} />
        <Route path="/analyzer" element={<Analyzer />} />

        <Route path="/analyze-image" element={<ImageAnalyzer />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute session={session} loading={loading}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/awareness" element={<Awareness />} />
        <Route path="/conclusion" element={<Conclusion />} />

        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>

      <Footer />
    </div>
  );
}

// Main Application
function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
