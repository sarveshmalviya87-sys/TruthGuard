import { useState } from "react";

function Analyzer() {
  const [newsText, setNewsText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [suspiciousWarnings, setSuspiciousWarnings] = useState([]);
  const [error, setError] = useState("");
  const [scanHistory, setScanHistory] = useState(() => {
  const savedHistory = localStorage.getItem("truthguardHistory");

  return savedHistory
    ? JSON.parse(savedHistory)
    : [];
});
  async function handleAnalyze() {
    if (!newsText.trim()) {
      setError("Please enter a news article before analyzing.");
      setMessage("");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const response = await fetch("http://localhost:5000/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newsText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "The request failed."
        );
      }

      setResult(data);
      setSuspiciousWarnings(data.suspicious_warnings || []);
setMessage("Analysis completed successfully.");

const newScan = {
  id: Date.now(),
  text: newsText,
  prediction: data.prediction,
  confidence: data.confidence,
  date: new Date().toLocaleString(),
};

setScanHistory((previousHistory) => {
  const updatedHistory = [
    newScan,
    ...previousHistory,
  ].slice(0, 10);

  localStorage.setItem(
    "truthguardHistory",
    JSON.stringify(updatedHistory)
  );

  return updatedHistory;
});
    } catch (err) {
      setError(
        err.message ||
          "Could not connect to the backend. Make sure the servers are running."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setNewsText("");
    setMessage("");
    setError("");
    setResult(null);
  }

  return (
    <main className="tg-analyzer">
      <section className="tg-analyzer-hero">
        <span className="tg-analyzer-eyebrow">
          <span className="tg-eyebrow-dot" />
          TRUTHGUARD / NEWS ANALYSIS
        </span>

        <h1>
          Examine the news.
          <br />
          <span>Think critically.</span>
        </h1>

        <p>
          Submit a news article to examine its content. TruthGuard uses a
          machine-learning model trained on the IFND dataset to classify the
          submitted text.
        </p>
      </section>

      <section className="tg-analyzer-grid">
        <div className="tg-panel tg-input-panel">
          <div className="tg-panel-heading">
            <div>
              <span className="tg-section-label">01 / INPUT</span>
              <h2>News article</h2>
              <p>Paste a headline or the full article below.</p>
            </div>

            <span className="tg-scan-badge">TEXT SCAN</span>
          </div>

          <label className="tg-input-label" htmlFor="tg-news-text">
            Article content
          </label>

          <textarea
            id="tg-news-text"
            className="tg-news-textarea"
            value={newsText}
            onChange={(event) => {
              setNewsText(event.target.value);
              setMessage("");
              setError("");
              setResult(null);
            }}
            placeholder="Paste your news headline or article here..."
            rows={10}
          />

          <div className="tg-input-meta">
            <span>{newsText.length} characters</span>

            <button
              type="button"
              className="tg-clear-button"
              onClick={handleClear}
            >
              <span aria-hidden="true">×</span> Clear text
            </button>
          </div>

          <button
            type="button"
            className="tg-analyze-button"
            onClick={handleAnalyze}
            disabled={loading}
          >
            <span>
              {loading ? "Analyzing article..." : "Analyze News"}
            </span>

            <span className="tg-button-arrow" aria-hidden="true">
              {loading ? "…" : "↗"}
            </span>
          </button>

          {message && (
            <div className="tg-feedback tg-feedback-success" role="status">
              <span aria-hidden="true">✓</span>
              {message}
            </div>
          )}

          {error && (
            <div className="tg-feedback tg-feedback-error" role="alert">
              <span aria-hidden="true">!</span>
              {error}
            </div>
          )}

          <p className="tg-privacy-note">
            <span aria-hidden="true">✦</span>
            This is a development demo. Avoid submitting private information.
          </p>
        </div>

        <aside className="tg-panel tg-results-panel">
          <div className="tg-panel-heading">
            <div>
              <span className="tg-section-label">02 / OUTPUT</span>
              <h2>Analysis report</h2>
              <p>Your machine-learning prediction will appear here.</p>
            </div>

            <span className="tg-report-icon" aria-hidden="true">
              ✦
            </span>
          </div>

          {result ? (
            <div className="tg-result-content">

              {/* MODEL RESULT */}
              <div className="tg-result-status">
                <span className="tg-result-check" aria-hidden="true">
                  ✓
                </span>

                <div>
                  <span className="tg-result-overline">
                    MODEL PREDICTION
                  </span>

                  <h3>{result.prediction}</h3>
                </div>

                <span className="tg-success-badge">
                  ANALYZED
                </span>
              </div>

              {/* PREDICTION */}
              <div className="tg-result-row">
                <span>Classification</span>

                <strong
                  style={{
                    color:
                      result.prediction === "Fake"
                        ? "#ef4444"
                        : "#22c55e",
                  }}
                >
                  {result.prediction}
                </strong>
              </div>

              {/* CONFIDENCE */}
              <div className="tg-result-row">
                <span>Model confidence</span>

                <strong>
                  {result.confidence}%
                </strong>
              </div>

              {/* MESSAGE */}
              <div className="tg-result-row">
                <span>Model message</span>

                <strong>
                  {result.message}
                </strong>
              </div>
              {/* EXPLANATION */}
<div
  className={`tg-result-explanation ${
    result.prediction === "Fake"
      ? "tg-explanation-fake"
      : "tg-explanation-true"
  }`}
>
  <div className="tg-explanation-heading">
    <div>
      <span className="tg-explanation-label">
        EXPLAINABLE AI
      </span>

      <h4>Why this result?</h4>
    </div>
    {/* SUSPICIOUS LANGUAGE WARNINGS */}
{suspiciousWarnings.length > 0 && (
  <div className="tg-suspicious-section">

    <div className="tg-suspicious-heading">
      <div>
        <span className="tg-suspicious-label">
          WARNING SIGNALS
        </span>

        <h4>Suspicious language detected</h4>
      </div>

      <span className="tg-suspicious-icon">
        !
      </span>
    </div>

    <p className="tg-suspicious-intro">
      This content contains language patterns that may require
      additional verification. These signals do not by themselves
      mean that the news is fake.
    </p>

    <div className="tg-warning-list">
      {suspiciousWarnings.map((warning, index) => (
        <div
          className="tg-warning-item"
          key={`${warning.matched_text}-${index}`}
        >
          <span className="tg-warning-dot">
            !
          </span>

          <div className="tg-warning-content">
            <strong>
              {warning.type}
            </strong>

            <span>
              "{warning.matched_text}"
            </span>

            <p>
              {warning.message}
            </p>
          </div>
        </div>
      ))}
    </div>

  </div>
)}

    <span className="tg-explanation-icon">
      ✦
    </span>
  </div>

  <div className="tg-explanation-text">
  {result.explanation || (
    <>
      The model classified this content as{" "}
      <strong>{result.prediction}</strong> with{" "}
      <strong>{result.confidence}%</strong> confidence.
      The prediction is based on language patterns learned from
      the training dataset and should be verified using reliable
      sources.
    </>
  )}
</div>

  {result.influential_features &&
    result.influential_features.length > 0 && (
      <div className="tg-explanation-terms">
        <span className="tg-terms-label">
          Key model terms
        </span>

        <div className="tg-term-list">
          {result.influential_features
            .slice(0, 3)
            .map((item, index) => (
              <span
                className="tg-term-chip"
                key={`${item.word}-${index}`}
                title={`Model influence: ${item.influence}`}
              >
                {item.word}
              </span>
            ))}
        </div>
      </div>
    )}
</div>
              {/* VERIFICATION STATUS */}
<div className="tg-result-row">
  <span>Verification status</span>

  <strong>
    {result.verification_status}
  </strong>
</div>

              {/* CONFIDENCE BAR */}
              <div
                style={{
                  marginTop: "24px",
                  marginBottom: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "8px",
                  }}
                >
                  <span>Confidence</span>
                  <strong>{result.confidence}%</strong>
                </div>

                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "#e5e7eb",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${result.confidence}%`,
                      height: "100%",
                      background:
                        result.prediction === "Fake"
                          ? "#ef4444"
                          : "#22c55e",
                      borderRadius: "20px",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>

              {/* SUBMITTED ARTICLE */}
              <div className="tg-result-article">
                <span>Submitted article</span>
                <p>{newsText}</p>
              </div>
                    {/* MODEL-INFLUENTIAL TERMS */}
{result.influential_features &&
  result.influential_features.length > 0 && (
    <div className="tg-result-article">
      <span>Model-influential terms</span>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginTop: "12px",
        }}
      >
        {result.influential_features.map((feature, index) => (
          <span
            key={`${feature.word}-${index}`}
            style={{
              padding: "7px 12px",
              border: "1px solid rgba(212, 175, 55, 0.45)",
              borderRadius: "20px",
              fontSize: "13px",
              fontWeight: "600",
            }}
            title={`Model influence: ${feature.influence}`}
          >
            {feature.word}
          </span>
        ))}
      </div>

      <p
        style={{
          marginTop: "12px",
          fontSize: "13px",
          opacity: 0.75,
        }}
      >
        These terms are statistical signals that influenced the
        model's classification. They are not proof that the article
        is true or fake.
      </p>
    </div>
  )}
              
              {/* MODEL INFORMATION */}
              <div className="tg-ai-pending">
                <span
                  className="tg-pending-icon"
                  aria-hidden="true"
                >
                  ✧
                </span>

                <div>
                  <strong>Machine-learning analysis complete</strong>

                  <p>
                    TruthGuard uses TF-IDF text features with a
                    Logistic Regression classifier trained on the
                    IFND dataset.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="tg-empty-result">
              <div className="tg-empty-graphic" aria-hidden="true">
                <div className="tg-graphic-ring">
                  <span>✦</span>
                </div>

                <span className="tg-graphic-line tg-line-one" />
                <span className="tg-graphic-line tg-line-two" />
              </div>

              <h3>Ready when you are</h3>

              <p>
                Submit an article to send it through the TruthGuard
                machine-learning model and see the classification result.
              </p>

              <div className="tg-empty-steps">
                <div>
                  <span className="tg-step-number">1</span>
                  <span>Enter news text</span>
                </div>

                <div>
                  <span className="tg-step-number">2</span>
                  <span>Run ML analysis</span>
                </div>

                <div>
                  <span className="tg-step-number">3</span>
                  <span>View prediction</span>
                </div>
              </div>
            </div>
          )}

          <div className="tg-results-disclaimer">
            <span aria-hidden="true">ⓘ</span>

            TruthGuard's classification is a machine-learning
            prediction based on patterns learned from its training
            dataset. It is not definitive proof that an article is
            factually true or false.
          </div>
        </aside>
            </section>

       {/* VERIFICATION & EXPLANATION */}
      {result && (
        <section className="tg-verification-section">
          <div className="tg-verification-header">
            <span className="tg-section-label">VERIFICATION</span>

            <h3>Understand the result</h3>

            <p>
              Use the model result as a screening signal and verify important
              claims with reliable sources before sharing them.
            </p>
          </div>

          <div className="tg-explanation-box">
            <strong>
              {result.prediction === "Fake"
                ? "⚠️ Verification recommended"
                : "✓ Verification still recommended"}
            </strong>

            <p>
              TruthGuard classified this article as{" "}
              <strong>{result.prediction}</strong> with{" "}
              <strong>{result.confidence}%</strong> model confidence.
              This classification is based on patterns learned from the
              training dataset and does not independently establish whether
              the claim is factually correct.
            </p>
          </div>

          <div className="tg-verification-checklist">
            <h4>Verification checklist</h4>

            <div className="tg-check-item">
              <span>01</span>
              <p>
                Check whether the claim appears on an official or authoritative
                source.
              </p>
            </div>

            <div className="tg-check-item">
              <span>02</span>
              <p>
                Look for independent reporting from reliable news organizations.
              </p>
            </div>

            <div className="tg-check-item">
              <span>03</span>
              <p>
                Check the publication date and whether an old story is being
                presented as new.
              </p>
            </div>

            <div className="tg-check-item">
              <span>04</span>
              <p>
                Be cautious with sensational headlines, unsupported numbers,
                and urgent sharing instructions.
              </p>
            </div>
          </div>

          <div className="tg-verification-sources">
            <h4>Useful verification sources</h4>

            <div className="tg-source-buttons">
              <a
                href="https://factcheck.pib.gov.in/"
                target="_blank"
                rel="noreferrer"
                className="tg-source-button"
              >
                PIB Fact Check ↗
              </a>

              <a
                href="https://toolbox.google.com/factcheck/explorer"
                target="_blank"
                rel="noreferrer"
                className="tg-source-button"
              >
                Google Fact Check Explorer ↗
              </a>
            </div>
          </div>
        </section>
      )}
      {/* SCAN HISTORY */}
      <section className="tg-history-section">
        <div className="tg-history-heading">
          <div>
            <span className="tg-section-label">03 / HISTORY</span>
            <h2>Recent scans</h2>
            <p>Your latest TruthGuard analysis results are saved here.</p>
          </div>
        </div>
              <button
  className="tg-history-clear"
 onClick={() => {
  const confirmed = window.confirm(
    "Are you sure you want to clear all scan history?"
  );

  if (confirmed) {
    localStorage.removeItem("truthguardHistory");
    setScanHistory([]);
  }
}}
>
  Clear history
</button>
        {scanHistory.length === 0 ? (
          <div className="tg-history-empty">
            No scans yet. Analyze a news article to create your first
            history entry.
          </div>
        ) : (
          <div className="tg-history-list">
            {scanHistory.map((scan) => (
<div
  className="tg-history-card"
  key={scan.id}
  onClick={() => {
    setNewsText(scan.text);
    setResult({
      prediction: scan.prediction,
      confidence: scan.confidence,
    });
    setMessage("Previous scan loaded.");
    setError("");
  }}
>                <div className="tg-history-card-top">
                  <strong
  className={
    scan.prediction === "Fake"
      ? "tg-history-fake"
      : "tg-history-true"
  }
>
  {scan.prediction === "Fake" ? "⚠ Fake" : "✓ TRUE"}
</strong>

                  <span>{scan.confidence}% confidence</span>
                </div>

                <p className="tg-history-text">
                  {scan.text}
                </p>

                <small>{scan.date}</small>
              </div>
            ))}
          </div>
        )}
            </section>

    </main>
  );
}
export default Analyzer;