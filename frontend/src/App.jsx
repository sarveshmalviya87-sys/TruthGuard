
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import Analyzer from "./pages/Analyzer";
import Login from "./pages/Login";
import "./App.css";

function Navbar() {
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
        <a href="/#features">Features</a>
        <Link to="/analyzer">News Analyzer</Link>
      </div>

      <Link to="/login" className="nav-button">
        Login <span>↗</span>
      </Link>
    </nav>
  );
}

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

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/analyzer" element={<Analyzer />} />
          <Route path="/login" element={<Login />} />
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;