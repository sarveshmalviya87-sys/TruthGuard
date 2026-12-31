
import { Link } from "react-router-dom";
import "./Conclusion.css";

function Conclusion() {
  return (
    <main className="conclusion-page">

      {/* HERO SECTION */}
      <section className="conclusion-hero">
        <div className="conclusion-hero-content">
          <span className="conclusion-tag">
            THE TRUTHGUARD INITIATIVE
          </span>

          <h1>
            Information is Power.
            <br />
            <span>Truth is Responsibility.</span>
          </h1>

          <p>
            In today's digital world, information travels faster
            than ever. But not everything we read, watch, or share
            is necessarily true. TruthGuard encourages everyone
            to question information, verify facts, and make
            informed decisions.
          </p>

          <Link to="/analyze-text" className="conclusion-btn">
            Start Analyzing News →
          </Link>
        </div>

        <div className="conclusion-hero-visual">
          <div className="conclusion-shield">
            <span>🛡️</span>
            <h3>TruthGuard</h3>
            <p>Technology for a More Informed World</p>
            <div className="conclusion-shield-line" />
            <span className="conclusion-shield-caption">
              THINK • VERIFY • TRUST
            </span>
          </div>
        </div>
      </section>

      {/* ABOUT PROJECT */}
      <section className="conclusion-about">
        <span className="conclusion-section-tag">
          ABOUT THE PROJECT
        </span>

        <h2>What Does <span>TruthGuard</span> Aim to Achieve?</h2>

        <p>
          TruthGuard is an AI-powered fake news detection
          web application designed to help users examine
          suspicious news content. It combines machine
          learning techniques with explainable results and
          external fact-checking references to support
          more informed news consumption.
        </p>

        <div className="conclusion-about-grid">
          <article>
            <span>🔎</span>
            <h3>Identify Suspicious News</h3>
            <p>
              Examine news statements and identify patterns
              associated with potentially misleading content.
            </p>
          </article>

          <article>
            <span>🤖</span>
            <h3>Use AI Technology</h3>
            <p>
              Apply machine learning to classify news content
              and provide prediction confidence.
            </p>
          </article>

          <article>
            <span>📚</span>
            <h3>Support Verification</h3>
            <p>
              Provide relevant fact-checking references
              to help users investigate claims further.
            </p>
          </article>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="conclusion-working">
        <span className="conclusion-section-tag">
          THE PROCESS
        </span>

        <h2>How <span>TruthGuard</span> Works</h2>

        <p className="conclusion-section-description">
          TruthGuard combines multiple technologies to help
          users examine potentially misleading information.
        </p>

        <div className="conclusion-steps">
          <article>
            <span className="conclusion-step-number">01</span>
            <div className="conclusion-step-icon">📝</div>
            <h3>Submit Content</h3>
            <p>
              Enter a news statement or upload an image
              for analysis.
            </p>
          </article>

          <article>
            <span className="conclusion-step-number">02</span>
            <div className="conclusion-step-icon">⚙️</div>
            <h3>AI Analysis</h3>
            <p>
              The system processes the submitted content
              using its configured machine learning models.
            </p>
          </article>

          <article>
            <span className="conclusion-step-number">03</span>
            <div className="conclusion-step-icon">📊</div>
            <h3>View Results</h3>
            <p>
              Review the prediction, confidence score,
              and available warning signals.
            </p>
          </article>

          <article>
            <span className="conclusion-step-number">04</span>
            <div className="conclusion-step-icon">🌐</div>
            <h3>Verify Further</h3>
            <p>
              Explore available external references and
              independently verify the information.
            </p>
          </article>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="conclusion-technology">
        <div className="conclusion-tech-content">
          <span className="conclusion-section-tag">
            TECHNOLOGY BEHIND TRUTHGUARD
          </span>

          <h2>Artificial Intelligence Meets <span>Information Verification</span></h2>

          <p>
            TruthGuard uses Natural Language Processing
            and machine learning techniques to examine
            textual news content. Its classification model
            analyzes patterns learned during training to
            generate predictions.
          </p>

          <p>
            Explainable AI techniques help highlight
            influential words, while external fact-checking
            references can provide additional context.
            These technologies work together to make
            news analysis more understandable.
          </p>

          <div className="conclusion-tech-tags">
            <span>Machine Learning</span>
            <span>Natural Language Processing</span>
            <span>TF-IDF</span>
            <span>Logistic Regression</span>
            <span>Explainable AI</span>
          </div>
        </div>

        <div className="conclusion-tech-visual">
          <div className="conclusion-tech-card">
            <span>🧠</span>
            <h3>Intelligent Analysis</h3>
            <div className="conclusion-tech-bar">
              <span />
            </div>
            <p>Machine Learning</p>
            <div className="conclusion-tech-bar">
              <span />
            </div>
            <p>Text Processing</p>
            <div className="conclusion-tech-bar">
              <span />
            </div>
            <p>Explainable Results</p>
          </div>
        </div>
      </section>

      {/* LIMITATIONS */}
      <section className="conclusion-limitations">
        <span className="conclusion-section-tag">
          RESPONSIBLE USE OF AI
        </span>

        <h2>Understanding the <span>Limitations</span></h2>

        <p>
          AI-based fake news detection is a supporting tool,
          not a replacement for human judgment or professional
          fact-checking.
        </p>

        <div className="conclusion-limits-grid">
          <article>
            <span>⚖️</span>
            <h3>Predictions Are Not Proof</h3>
            <p>
              A model prediction does not establish whether
              a news claim is definitively true or false.
            </p>
          </article>

          <article>
            <span>📖</span>
            <h3>Context Matters</h3>
            <p>
              Satire, opinions, incomplete information,
              and changing events can affect interpretation.
            </p>
          </article>

          <article>
            <span>🔄</span>
            <h3>Continuous Improvement</h3>
            <p>
              Models need updated data, testing, and evaluation
              to remain useful as misinformation evolves.
            </p>
          </article>
        </div>
      </section>

      {/* FINAL MESSAGE */}
      <section className="conclusion-final">
        <div className="conclusion-final-icon">🛡️</div>

        <span className="conclusion-section-tag">
          OUR MESSAGE TO EVERYONE
        </span>

        <h2>
          Think Before You Share.
          <br />
          <span>Verify Before You Believe.</span>
        </h2>

        <p>
          The fight against misinformation begins with
          every individual. Stay curious, question what
          you see, check your sources, and help create
          a more informed digital community.
        </p>

        <Link to="/analyze-text" className="conclusion-btn">
          Experience TruthGuard →
        </Link>
      </section>

    </main>
  );
}

export default Conclusion;
