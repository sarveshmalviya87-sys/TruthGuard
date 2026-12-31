
import { Link } from "react-router-dom";
import "./Awareness.css";

function Awareness() {
  const warningSigns = [
    {
      icon: "📰",
      title: "Misleading Headlines",
      description:
        "Sensational or shocking headlines may exaggerate facts to attract clicks. Always read the complete article."
    },
    {
      icon: "🔍",
      title: "No Reliable Sources",
      description:
        "Trustworthy news provides verifiable sources, evidence, and references. Be careful with unsupported claims."
    },
    {
      icon: "📅",
      title: "Outdated Information",
      description:
        "Old news, photographs, and reports can be shared as recent events. Always check the original publication date."
    },
    {
      icon: "⚠️",
      title: "Emotional Manipulation",
      description:
        "Fake news often uses fear, anger, or excitement to influence readers and encourage immediate sharing."
    },
    {
      icon: "🖼️",
      title: "Manipulated Images",
      description:
        "Images and videos can be edited, taken out of context, or generated using artificial intelligence."
    }
  ];

  const verificationSteps = [
    "Read beyond the headline before believing a story.",
    "Check the author, publisher, and publication date.",
    "Compare the information with multiple reliable news sources.",
    "Look for original evidence and supporting references.",
    "Use fact-checking platforms to verify suspicious claims.",
    "Never share information when its authenticity is uncertain."
  ];

  return (
    <main className="awareness-page">

      <section className="awareness-hero">
        <div className="awareness-hero-content">
          <span className="awareness-tag">
            DIGITAL MEDIA LITERACY
          </span>

          <h1>
            Stop Misinformation.
            <br />
            <span>Start Thinking Critically.</span>
          </h1>

          <p>
            In a world where information spreads in seconds,
            knowing what to trust is more important than ever.
            Learn to recognize fake news, identify misleading
            content, and become a responsible digital citizen.
          </p>

          <a href="#warning-signs" className="awareness-btn">
            Explore Awareness →
          </a>
        </div>

        <div className="awareness-hero-visual">
          <div className="awareness-visual-card">
            <div className="awareness-visual-icon">🛡️</div>
            <h3>Think Before You Trust</h3>
            <p>Question. Verify. Understand.</p>
            <div className="awareness-visual-line" />
            <span>TRUTHGUARD • DIGITAL AWARENESS</span>
          </div>
        </div>
      </section>

      <section className="awareness-intro">
        <span className="awareness-section-tag">UNDERSTANDING THE PROBLEM</span>
        <h2>What is <span>Fake News?</span></h2>

        <p>
          Fake news refers to false, inaccurate, or misleading
          information presented in a way that makes it appear
          like genuine news. It can spread through websites,
          social media, messaging applications, images, and videos.
        </p>

        <div className="awareness-types">
          <article className="awareness-type-card">
            <span>📢</span>
            <h3>Misinformation</h3>
            <p>
              False or inaccurate information shared without
              necessarily intending to deceive others.
            </p>
          </article>

          <article className="awareness-type-card">
            <span>🎭</span>
            <h3>Disinformation</h3>
            <p>
              False information deliberately created or
              distributed to mislead people.
            </p>
          </article>

          <article className="awareness-type-card">
            <span>✂️</span>
            <h3>Malinformation</h3>
            <p>
              Genuine information used out of context or
              manipulated to cause harm.
            </p>
          </article>
        </div>
      </section>

      <section className="awareness-warning" id="warning-signs">
        <span className="awareness-section-tag">BE AWARE</span>
        <h2>5 Warning Signs of <span>Fake News</span></h2>

        <p className="awareness-section-description">
          Recognize these common indicators before believing
          or sharing a news story.
        </p>

        <div className="awareness-warning-grid">
          {warningSigns.map((item, index) => (
            <article className="awareness-warning-card" key={item.title}>
              <div className="awareness-card-top">
                <span className="awareness-card-icon">{item.icon}</span>
                <span className="awareness-card-number">
                  0{index + 1}
                </span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="awareness-verification">
        <div className="awareness-verification-content">
          <span className="awareness-section-tag">VERIFY BEFORE YOU SHARE</span>
          <h2>Become a <span>Smart News Reader</span></h2>
          <p>
            A few simple habits can help you avoid misinformation
            and make better decisions online.
          </p>

          <div className="awareness-checklist">
            {verificationSteps.map((step, index) => (
              <div className="awareness-check-item" key={index}>
                <span>✓</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="awareness-verification-visual">
          <div className="awareness-check-illustration">
            <span>🔎</span>
            <h3>Verify the Facts</h3>
            <p>Don't let misinformation decide what you believe.</p>
          </div>
        </div>
      </section>

      <section className="awareness-ai">
        <span className="awareness-section-tag">THE DIGITAL AGE</span>
        <h2>AI-Generated Images & <span>Deepfakes</span></h2>

        <p>
          Artificial intelligence can create realistic images,
          videos, and audio that may look or sound genuine.
          Deepfakes and manipulated media can be used to spread
          false stories or misrepresent real events.
        </p>

        <div className="awareness-ai-grid">
          <div>
            <span>🤖</span>
            <h3>AI-Generated Content</h3>
            <p>
              Images, voices, and videos created using artificial
              intelligence may not represent real events.
            </p>
          </div>

          <div>
            <span>🎬</span>
            <h3>Deepfake Videos</h3>
            <p>
              Digitally manipulated videos can make people appear
              to say or do things they never actually did.
            </p>
          </div>

          <div>
            <span>🔬</span>
            <h3>Verify Visual Evidence</h3>
            <p>
              Check original sources, reverse-search images,
              and look for independent confirmation.
            </p>
          </div>
        </div>
      </section>

      <section className="awareness-cta">
        <span>🛡️</span>
        <h2>Not Sure Whether a News Story Is Genuine?</h2>
        <p>
          Let TruthGuard help you examine suspicious news
          using machine learning and available fact-checking references.
        </p>
        <Link to="/analyze-text" className="awareness-btn">
          Analyze News Now →
        </Link>
      </section>

    </main>
  );
}

export default Awareness;
