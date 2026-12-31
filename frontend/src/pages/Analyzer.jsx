
import { useState } from "react";
import { supabase } from "../supabaseClient";

function Analyzer() {
  const [newsText, setNewsText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [suspiciousWarnings, setSuspiciousWarnings] = useState([]);
  const [error, setError] = useState("");

  // Load saved scan history safely.
  const [scanHistory, setScanHistory] = useState(() => {
    try {
      const savedHistory = localStorage.getItem("truthguardHistory");
      const parsedHistory = savedHistory
        ? JSON.parse(savedHistory)
        : [];

      return Array.isArray(parsedHistory) ? parsedHistory : [];
    } catch {
      return [];
    }
  });

  // Save history to localStorage.
  function saveHistory(updatedHistory) {
    try {
      localStorage.setItem(
        "truthguardHistory",
        JSON.stringify(updatedHistory)
      );
    } catch (storageError) {
      console.error("Could not save scan history:", storageError);
    }
  }

  // Save history to Supabase for the logged-in user.
  async function saveToSupabase(scan) {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error("Could not get logged-in user:", userError.message);
        return;
      }

      // If the user is not logged in, keep local history only.
      if (!user) {
        return;
      }

      const { error: insertError } = await supabase
        .from("text_analysis_history")
        .insert({
          user_id: user.id,
          analysis_data: scan,
        });

      if (insertError) {
        console.error(
          "Could not save text history to Supabase:",
          insertError.message
        );
      } else {
        console.log("Text analysis saved to Supabase successfully.");
      }
    } catch (cloudError) {
      console.error("Supabase history error:", cloudError);
    }
  }

  async function handleAnalyze() {
    if (!newsText.trim()) {
      setError("Please enter a news article before analyzing.");
      setMessage("");
      setResult(null);
      setSuspiciousWarnings([]);
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);
    setSuspiciousWarnings([]);

    try {
      const response = await fetch(
        "http://localhost:5000/api/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ newsText: newsText.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "The request failed."
        );
      }

      if (!data.prediction) {
        throw new Error(
          "The server response did not contain a prediction."
        );
      }

      setResult(data);

      setSuspiciousWarnings(
        Array.isArray(data.suspicious_warnings)
          ? data.suspicious_warnings
          : []
      );

      setMessage("Analysis completed successfully.");

      // Create the scan record.
      const newScan = {
        id: Date.now(),
        text: newsText,
        prediction: data.prediction,
        confidence: data.confidence,
        message: data.message,
        verification_status: data.verification_status,
        explanation: data.explanation,
        influential_features: data.influential_features || [],
        suspicious_warnings: data.suspicious_warnings || [],
        google_factchecks: data.google_factchecks || null,
        date: new Date().toLocaleString(),
      };

      // Save to existing localStorage history.
      setScanHistory((previousHistory) => {
        const updatedHistory = [
          newScan,
          ...previousHistory,
        ].slice(0, 10);

        saveHistory(updatedHistory);
        return updatedHistory;
      });

      // Also save to Supabase for logged-in users.
      // Cloud saving errors will not affect the analysis result.
      await saveToSupabase(newScan);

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
    setSuspiciousWarnings([]);
  }

  function handleLoadScan(scan) {
    setNewsText(scan.text || "");

    const previousResult = {
      prediction: scan.prediction || "Unknown",
      confidence: scan.confidence ?? 0,
      message: scan.message || "Loaded from previous scan history.",
      verification_status:
        scan.verification_status || "Not independently verified",
      explanation: scan.explanation || "",
      influential_features: Array.isArray(scan.influential_features)
        ? scan.influential_features
        : [],
      suspicious_warnings: Array.isArray(scan.suspicious_warnings)
        ? scan.suspicious_warnings
        : [],
      google_factchecks: scan.google_factchecks || null,
    };

    setResult(previousResult);
    setSuspiciousWarnings(previousResult.suspicious_warnings);
    setMessage("Previous scan loaded.");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleClearHistory() {
    const confirmed = window.confirm(
      "Are you sure you want to clear all scan history?"
    );

    if (confirmed) {
      try {
        localStorage.removeItem("truthguardHistory");
      } catch (storageError) {
        console.error("Could not clear scan history:", storageError);
      }

      setScanHistory([]);
    }
  }

  // Keep confidence within the valid range for the progress bar.
  const confidenceValue = Number(result?.confidence);
  const safeConfidence = Number.isFinite(confidenceValue)
    ? Math.min(100, Math.max(0, confidenceValue))
    : 0;

  const isFake = result?.prediction?.toLowerCase() === "fake";

  // Normalize claim text before comparing it with the submitted article.
  const normalizeClaim = (text) =>
    String(text || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

  const submittedClaim = normalizeClaim(newsText);

  const factCheckResults = Array.isArray(
    result?.google_factchecks?.results
  )
    ? result.google_factchecks.results
    : [];

  const exactFactChecks = factCheckResults.filter(
    (item) => normalizeClaim(item.claim) === submittedClaim
  );

  const relatedFactChecks = factCheckResults.filter(
    (item) => normalizeClaim(item.claim) !== submittedClaim
  );

  function renderFactCheckRecords(records) {
    return records.map((claim, claimIndex) => (
      <article
        className="tg-warning-item"
        key={`${claim.claim || "claim"}-${claimIndex}`}
      >
        <div className="tg-warning-content">
          <strong>{claim.claim || "Related claim"}</strong>

          {claim.claimant && <p>Claimant: {claim.claimant}</p>}

          {claim.claim_date && <p>Claim date: {claim.claim_date}</p>}

          {Array.isArray(claim.reviews) && claim.reviews.length > 0 ? (
            <div style={{ marginTop: "12px" }}>
              {claim.reviews.map((review, reviewIndex) => (
                <div
                  key={`${review.publisher || "publisher"}-${reviewIndex}`}
                  style={{
                    padding: "12px",
                    marginTop: "8px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    borderRadius: "10px",
                  }}
                >
                  <strong>
                    {review.publisher || "Fact-check publisher"}
                  </strong>

                  {review.rating && (
                    <p>
                      <strong>Rating: </strong>
                      {review.rating}
                    </p>
                  )}

                  {review.review_date && (
                    <p>
                      <strong>Review date: </strong>
                      {review.review_date}
                    </p>
                  )}

                  {review.title && <p>{review.title}</p>}

                  {review.url && (
                    <a
                      href={review.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tg-source-button"
                      style={{
                        display: "inline-block",
                        marginTop: "8px",
                      }}
                    >
                      Read fact-check ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>No review details were provided for this record.</p>
          )}
        </div>
      </article>
    ));
  }

  return (
    <main className="tg-analyzer">
      {/* PAGE INTRODUCTION */}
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
          machine-learning model trained on the IFND dataset to classify
          the submitted text.
        </p>
      </section>

      {/* INPUT AND OUTPUT */}
      <section className="tg-analyzer-grid">
        {/* NEWS INPUT */}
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
              setSuspiciousWarnings([]);
            }}
            placeholder="Paste your news headline or article here..."
            rows={10}
            aria-describedby="tg-input-character-count"
          />

          <div className="tg-input-meta">
            <span id="tg-input-character-count">
              {newsText.length} characters
            </span>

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

        {/* ANALYSIS REPORT */}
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
              {/* MODEL PREDICTION */}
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

                <span className="tg-success-badge">ANALYZED</span>
              </div>

              {/* CLASSIFICATION */}
              <div className="tg-result-row">
                <span>Classification</span>

                <strong
                  style={{
                    color: isFake ? "#ef4444" : "#22c55e",
                  }}
                >
                  {result.prediction}
                </strong>
              </div>

              {/* CONFIDENCE */}
              <div className="tg-result-row">
                <span>Model confidence</span>
                <strong>{result.confidence ?? "N/A"}%</strong>
              </div>

              {/* MODEL MESSAGE */}
              <div className="tg-result-row">
                <span>Model message</span>
                <strong>
                  {result.message || "Analysis completed."}
                </strong>
              </div>

              {/* EXPLANATION */}
              <div
                className={`tg-result-explanation ${
                  isFake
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

                  <span className="tg-explanation-icon" aria-hidden="true">
                    ✦
                  </span>
                </div>

                <div className="tg-explanation-text">
                  {result.explanation || (
                    <>
                      The model classified this content as{" "}
                      <strong>{result.prediction}</strong> with{" "}
                      <strong>{result.confidence}%</strong> confidence.
                      This prediction is based on language patterns learned
                      from the training dataset. Verify important claims
                      using reliable sources.
                    </>
                  )}
                </div>

                {Array.isArray(result.influential_features) &&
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

              {/* SUSPICIOUS LANGUAGE WARNINGS */}
              {suspiciousWarnings.length > 0 && (
                <section className="tg-suspicious-section">
                  <div className="tg-suspicious-heading">
                    <div>
                      <span className="tg-suspicious-label">
                        WARNING SIGNALS
                      </span>

                      <h4>Suspicious language detected</h4>
                    </div>

                    <span className="tg-suspicious-icon" aria-hidden="true">
                      !
                    </span>
                  </div>

                  <p className="tg-suspicious-intro">
                    This content contains language patterns that may require
                    additional verification. These signals do not by
                    themselves mean that the news is fake.
                  </p>

                  <div className="tg-warning-list">
                    {suspiciousWarnings.map((warning, index) => (
                      <div
                        className="tg-warning-item"
                        key={`${warning.matched_text || warning.type || "warning"}-${index}`}
                      >
                        <span className="tg-warning-dot" aria-hidden="true">
                          !
                        </span>

                        <div className="tg-warning-content">
                          <strong>
                            {warning.type || "Warning signal"}
                          </strong>

                          {warning.matched_text && (
                            <span>
                              "{warning.matched_text}"
                            </span>
                          )}

                          {warning.message && <p>{warning.message}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* GOOGLE FACT-CHECKS */}
              <section
                className="tg-suspicious-section"
                aria-labelledby="tg-google-factchecks-title"
              >
                <div className="tg-suspicious-heading">
                  <div>
                    <span className="tg-suspicious-label">
                      EXTERNAL REFERENCES
                    </span>

                    <h4 id="tg-google-factchecks-title">
                      Google fact-check results
                    </h4>
                  </div>

                  <span className="tg-suspicious-icon" aria-hidden="true">
                    ↗
                  </span>
                </div>

                <p className="tg-suspicious-intro">
                  Google returns fact-check records related to your submitted
                  text. These records do not automatically verify your entire
                  article. Review the original publisher's rating and article.
                </p>

                {!result.google_factchecks ||
                result.google_factchecks.status === "not_configured" ? (
                  <p className="tg-warning-item">
                    Google Fact Check search is not configured.
                  </p>
                ) : result.google_factchecks.status !== "success" ? (
                  <p className="tg-warning-item">
                    Related fact-check records are currently unavailable.
                  </p>
                ) : factCheckResults.length === 0 ? (
                  <p className="tg-warning-item">
                    No matching fact-check records were found. This does not
                    mean the submitted claim is true or independently verified.
                  </p>
                ) : (
                  <>
                    {exactFactChecks.length > 0 && (
                      <div>
                        <h4 style={{ marginTop: "20px", marginBottom: "12px" }}>
                          Exact text matches
                        </h4>

                        <p className="tg-suspicious-intro">
                          These records have claim text matching your submitted
                          text. This is a text match, not proof of factual
                          accuracy.
                        </p>

                        <div className="tg-warning-list">
                          {renderFactCheckRecords(exactFactChecks)}
                        </div>
                      </div>
                    )}

                    {relatedFactChecks.length > 0 && (
                      <div>
                        <h4 style={{ marginTop: "20px", marginBottom: "12px" }}>
                          Related fact-checks
                        </h4>

                        <p className="tg-suspicious-intro">
                          These records discuss related claims but do not
                          exactly match your submitted text.
                        </p>

                        <div className="tg-warning-list">
                          {renderFactCheckRecords(relatedFactChecks)}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* VERIFICATION STATUS */}
              <div className="tg-result-row">
                <span>Verification status</span>

                <strong>
                  {result.verification_status || "Not independently verified"}
                </strong>
              </div>

              {/* CONFIDENCE PROGRESS BAR */}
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
                  <strong>{result.confidence ?? "N/A"}%</strong>
                </div>

                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "#e5e7eb",
                    borderRadius: "20px",
                    overflow: "hidden",
                  }}
                  role="progressbar"
                  aria-label="Model confidence"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={safeConfidence}
                >
                  <div
                    style={{
                      width: `${safeConfidence}%`,
                      height: "100%",
                      background: isFake ? "#ef4444" : "#22c55e",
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
              {Array.isArray(result.influential_features) &&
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
                      These terms are statistical signals that influenced
                      the model's classification. They are not proof that
                      the article is true or fake.
                    </p>
                  </div>
                )}

              {/* MODEL INFORMATION */}
              <div className="tg-ai-pending">
                <span className="tg-pending-icon" aria-hidden="true">
                  ✧
                </span>

                <div>
                  <strong>Machine-learning analysis complete</strong>

                  <p>
                    TruthGuard uses TF-IDF text features with a Logistic
                    Regression classifier trained on the IFND dataset.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* EMPTY REPORT */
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

            TruthGuard's classification is a machine-learning prediction
            based on patterns learned from its training dataset. It is not
            definitive proof that an article is factually true or false.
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
              {isFake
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
                Check whether the claim appears on an official or
                authoritative source.
              </p>
            </div>

            <div className="tg-check-item">
              <span>02</span>
              <p>
                Look for independent reporting from reliable news
                organizations.
              </p>
            </div>

            <div className="tg-check-item">
              <span>03</span>
              <p>
                Check the publication date and whether an old story is
                being presented as new.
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
                rel="noopener noreferrer"
                className="tg-source-button"
              >
                PIB Fact Check ↗
              </a>

              <a
                href="https://toolbox.google.com/factcheck/explorer"
                target="_blank"
                rel="noopener noreferrer"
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

          {scanHistory.length > 0 && (
            <button
              type="button"
              className="tg-history-clear"
              onClick={handleClearHistory}
            >
              Clear history
            </button>
          )}
        </div>

        {scanHistory.length === 0 ? (
          <div className="tg-history-empty">
            No scans yet. Analyze a news article to create your first
            history entry.
          </div>
        ) : (
          <div className="tg-history-list">
            {scanHistory.map((scan) => (
              <button
                type="button"
                className="tg-history-card"
                key={scan.id}
                onClick={() => handleLoadScan(scan)}
                aria-label={`Load previous scan classified as ${scan.prediction}`}
              >
                <div className="tg-history-card-top">
                  <strong
                    className={
                      scan.prediction?.toLowerCase() === "fake"
                        ? "tg-history-fake"
                        : "tg-history-true"
                    }
                  >
                    {scan.prediction?.toLowerCase() === "fake"
                      ? "⚠ Fake"
                      : "✓ TRUE"}
                  </strong>

                  <span>{scan.confidence}% confidence</span>
                </div>

                <p className="tg-history-text">{scan.text}</p>

                <small>{scan.date}</small>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Analyzer;
