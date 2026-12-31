
import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="tg-home">

      {/* HERO SECTION */}
      <section className="tg-hero">

        <div className="tg-hero-content">
          <div className="tg-eyebrow">
            <span className="tg-pulse"></span>
            AI-POWERED NEWS INTELLIGENCE
          </div>

          <h1>
            Guard the truth
            <br />
            in an era of
            <br />
            <span>misinformation.</span>
          </h1>

          <p className="tg-hero-description">
            Not everything you read online is true.
            TruthGuard helps you examine news, identify
            suspicious information and explore credible
            fact-checking sources.
          </p>

          <div className="tg-actions">
            <Link to="/analyzer" className="tg-primary-btn">
              Analyze News <span>→</span>
            </Link>

            <a href="#tg-features" className="tg-secondary-btn">
              Discover More
            </a>
          </div>

          <div className="tg-trust-points">
            <span>✓ AI-assisted analysis</span>
            <span>✓ Fact-check references</span>
            <span>✓ Informed decisions</span>
          </div>
        </div>

        {/* VERIFICATION ILLUSTRATION */}
        <div className="tg-hero-art">

          <div className="tg-art-glow"></div>

          <div className="tg-main-card">

            <div className="tg-card-top">
              <div className="tg-brand-mark">T</div>

              <div>
                <h3>TruthGuard</h3>
                <p>Verification workspace</p>
              </div>

              <span className="tg-ready">
                <span></span> READY
              </span>
            </div>

            <div className="tg-shield-area">

              <div className="tg-ring tg-ring-one"></div>
              <div className="tg-ring tg-ring-two"></div>

              <div className="tg-big-shield">
                <svg
                  viewBox="0 0 100 110"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M50 5 L88 20 V49 C88 76 72 94 50 105 C28 94 12 76 12 49 V20 Z"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M32 53 L45 66 L70 39"
                    stroke="#C69A43"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <span className="tg-floating-symbol symbol-one">✓</span>
              <span className="tg-floating-symbol symbol-two">✦</span>
              <span className="tg-floating-symbol symbol-three">●</span>

            </div>

            <div className="tg-status-list">

              <div className="tg-status-item">
                <span className="tg-status-icon green">✓</span>
                <div>
                  <strong>Fact-check references</strong>
                  <small>Explore available verification sources</small>
                </div>
                <span className="tg-status-arrow">↗</span>
              </div>

              <div className="tg-status-item">
                <span className="tg-status-icon gold">!</span>
                <div>
                  <strong>Content indicators</strong>
                  <small>Examine potentially suspicious patterns</small>
                </div>
                <span className="tg-status-arrow">↗</span>
              </div>

            </div>

            <div className="tg-card-bottom">
              <span>THINK CRITICALLY</span>
              <span>VERIFY INFORMATION</span>
            </div>

          </div>

          <div className="tg-floating-card tg-floating-top">
            <span className="tg-floating-check">✓</span>
            <div>
              <strong>Verify information</strong>
              <small>Look beyond headlines</small>
            </div>
          </div>

          <div className="tg-floating-card tg-floating-bottom">
            <span className="tg-floating-gold">✦</span>
            <div>
              <strong>Stay informed</strong>
              <small>Make thoughtful decisions</small>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="tg-features" id="tg-features">

        <div className="tg-section-heading">
          <span className="tg-section-label">WHY TRUTHGUARD</span>

          <h2>
            Information deserves
            <br />
            <span>verification.</span>
          </h2>

          <p>
            Explore tools that help you approach online information
            with greater awareness and a critical mindset.
          </p>
        </div>

        <div className="tg-feature-grid">

          <article className="tg-feature-card">
            <div className="tg-feature-icon">⌕</div>
            <span className="tg-feature-number">01</span>

            <h3>AI News Analysis</h3>

            <p>
              Examine news articles using machine learning
              to identify potentially misleading content.
            </p>

            <Link to="/analyzer">
              Analyze an article <span>→</span>
            </Link>
          </article>

          <article className="tg-feature-card">
            <div className="tg-feature-icon">◈</div>
            <span className="tg-feature-number">02</span>

            <h3>Fact-check References</h3>

            <p>
              Explore related fact-checking articles,
              publishers and available review ratings.
            </p>

            <Link to="/analyzer">
              Explore fact-checks <span>→</span>
            </Link>
          </article>

          <article className="tg-feature-card">
            <div className="tg-feature-icon">◎</div>
            <span className="tg-feature-number">03</span>

            <h3>Understand Results</h3>

            <p>
              Review prediction confidence, suspicious
              indicators and analysis explanations.
            </p>

            <Link to="/analyzer">
              View analysis <span>→</span>
            </Link>
          </article>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="tg-how-section">

        <div className="tg-how-heading">
          <span className="tg-section-label">SIMPLE PROCESS</span>
          <h2>Think. Examine. <span>Verify.</span></h2>
          <p>Three simple steps towards more informed reading.</p>
        </div>

        <div className="tg-how-grid">

          <div className="tg-how-item">
            <span>01</span>
            <h3>Submit the news</h3>
            <p>Paste the news article or statement you want to examine.</p>
          </div>

          <div className="tg-how-item">
            <span>02</span>
            <h3>Examine the content</h3>
            <p>TruthGuard analyses the submitted text and searches for related fact-checks.</p>
          </div>

          <div className="tg-how-item">
            <span>03</span>
            <h3>Review the findings</h3>
            <p>Explore the results and available references before drawing conclusions.</p>
          </div>

        </div>

        <Link to="/analyzer" className="tg-primary-btn tg-how-button">
          Try TruthGuard <span>→</span>
        </Link>

      </section>

      {/* DISCLAIMER */}
      <section className="tg-disclaimer">
        <span>✦</span>
        <p>
          <strong>A reminder:</strong> AI predictions are not guaranteed
          factual verdicts. Always consider credible sources and
          independent verification before sharing information.
        </p>
      </section>

    </main>
  );
}

export default Home;
