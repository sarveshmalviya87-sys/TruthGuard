
import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="page-container">
      <section className="hero">
        <div className="hero-content">
          <div className="announcement">
            <span className="status-dot"></span>
            AI-POWERED NEWS ANALYSIS
          </div>

          <h1>
            Truth matters.
            <br />
            <span className="gold-text">Verify before</span>
            <br />
            you believe.
          </h1>

          <p className="hero-description">
            TruthGuard helps you examine news articles and identify
            potentially misleading information with AI-assisted analysis.
          </p>

          <div className="hero-buttons">
            <Link to="/analyzer" className="primary-button">
              Analyze News <span>→</span>
            </Link>

            <a href="#features" className="secondary-button">
              Explore Features
            </a>
          </div>

          <div className="trust-note">
            <span>✦</span>
            Understand the news. Make informed decisions.
          </div>
        </div>

        <div className="hero-visual">
          <div className="glow"></div>

          <div className="visual-card">
            <div className="visual-card-header">
              <div className="mini-logo">T</div>
              <div>
                <h3>TruthGuard AI</h3>
                <p>News intelligence interface</p>
              </div>
              <span className="live-badge">● READY</span>
            </div>

            <div className="scan-illustration">
              <div className="orbit orbit-one"></div>
              <div className="orbit orbit-two"></div>

              <div className="shield">
                <span>✓</span>
              </div>

              <div className="orbit-dot dot-one"></div>
              <div className="orbit-dot dot-two"></div>
              <div className="orbit-dot dot-three"></div>
            </div>

            <div className="visual-caption">
              <span className="caption-icon">✦</span>
              <div>
                <h4>Look beyond the headline</h4>
                <p>Examine information with a critical eye.</p>
              </div>
            </div>

            <div className="visual-footer">
              <span>TEXT ANALYSIS</span>
              <span>AI-ASSISTED VERIFICATION</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-label">WHAT TRUTHGUARD OFFERS</span>
          <h2>
            Clarity in an age of <span className="gold-text">noise.</span>
          </h2>
          <p>
            Tools designed to help you examine news and understand
            the information you read.
          </p>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <div className="feature-icon">⌕</div>
            <h3>News Analysis</h3>
            <p>
              Submit an article for AI-assisted analysis.
            </p>
            <Link to="/analyzer">Explore analysis →</Link>
          </article>

          <article className="feature-card">
            <div className="feature-icon">◈</div>
            <h3>Suspicious Indicators</h3>
            <p>
              Examine language patterns that may deserve closer attention.
            </p>
            <Link to="/analyzer">Examine an article →</Link>
          </article>

          <article className="feature-card">
            <div className="feature-icon">◎</div>
            <h3>Understand Results</h3>
            <p>
              View model predictions and explanations when the AI
              service is integrated.
            </p>
            <Link to="/analyzer">Get started →</Link>
          </article>
        </div>
      </section>
    </main>
  );
}

export default Home;