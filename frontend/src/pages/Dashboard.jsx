
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

function Dashboard() {
  const [history, setHistory] = useState([]);
  const [imageHistory, setImageHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      // Get the currently logged-in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        setHistory([]);
        setImageHistory([]);
        return;
      }

      // Fetch this user's text and image history.
      // Supabase RLS ensures users can only access their own records.
      const [textResult, imageResult] = await Promise.all([
        supabase
          .from("text_analysis_history")
          .select("id, analysis_data, created_at")
          .order("created_at", { ascending: false }),

        supabase
          .from("image_analysis_history")
          .select("id, analysis_data, created_at")
          .order("created_at", { ascending: false }),
      ]);

      if (textResult.error) {
        throw textResult.error;
      }

      if (imageResult.error) {
        throw imageResult.error;
      }

      // Convert Supabase rows into the format used by the dashboard.
      const textRecords = (textResult.data || []).map((row) => ({
        ...(row.analysis_data || {}),
        id: row.id,
        date:
          row.analysis_data?.date ||
          new Date(row.created_at).toLocaleString(),
      }));

      const imageRecords = (imageResult.data || []).map((row) => ({
        ...(row.analysis_data || {}),
        id: row.id,
        date:
          row.analysis_data?.date ||
          new Date(row.created_at).toLocaleString(),
      }));

      setHistory(textRecords);
      setImageHistory(imageRecords);
    } catch (error) {
      console.error("Could not load dashboard history:", error);
      setError(
        error.message ||
          "Could not load your analysis history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();

    // Refresh history when the user returns to this browser tab.
    window.addEventListener("focus", loadHistory);

    return () => {
      window.removeEventListener("focus", loadHistory);
    };
  }, []);

  // TEXT ANALYSIS STATISTICS

  const totalScans = history.length;

  const fakeScans = history.filter(
    (scan) => scan.prediction?.toLowerCase() === "fake"
  ).length;

  const genuineScans = history.filter((scan) =>
    ["true", "genuine"].includes(scan.prediction?.toLowerCase())
  ).length;

  const unknownScans = totalScans - fakeScans - genuineScans;

  const confidenceValues = history
    .map((scan) => Number(scan.confidence))
    .filter((value) => Number.isFinite(value));

  const averageConfidence =
    confidenceValues.length > 0
      ? (
          confidenceValues.reduce((sum, value) => sum + value, 0) /
          confidenceValues.length
        ).toFixed(1)
      : "0.0";

  const fakePercentage =
    totalScans > 0 ? (fakeScans / totalScans) * 100 : 0;

  const genuinePercentage =
    totalScans > 0 ? (genuineScans / totalScans) * 100 : 0;

  // IMAGE ANALYSIS STATISTICS

  const totalImageScans = imageHistory.length;

  const lowSignals = imageHistory.filter(
    (scan) => scan.category === "Low AI Signal"
  ).length;

  const moderateSignals = imageHistory.filter(
    (scan) => scan.category === "Moderate AI Signal"
  ).length;

  const highSignals = imageHistory.filter(
    (scan) => scan.category === "High AI Signal"
  ).length;

  const lowPercentage =
    totalImageScans > 0
      ? (lowSignals / totalImageScans) * 100
      : 0;

  const moderatePercentage =
    totalImageScans > 0
      ? (moderateSignals / totalImageScans) * 100
      : 0;

  const highPercentage =
    totalImageScans > 0
      ? (highSignals / totalImageScans) * 100
      : 0;

  const imageLikelihoodValues = imageHistory
    .map((scan) => Number(scan.aiLikelihood))
    .filter((value) => Number.isFinite(value));

  const averageAiLikelihood =
    imageLikelihoodValues.length > 0
      ? (
          imageLikelihoodValues.reduce(
            (sum, value) => sum + value,
            0
          ) / imageLikelihoodValues.length
        ).toFixed(1)
      : "0.0";

  return (
    <main className="tg-dashboard">
      {/* DASHBOARD HERO */}

      <section className="tg-dashboard-hero">
        <span className="tg-section-label">
          TRUTHGUARD / ANALYTICS
        </span>

        <h1>
          Your analysis <span>dashboard.</span>
        </h1>

        <p>
          Get an overview of your recent news and image analysis
          activity and machine-learning predictions.
        </p>
      </section>

      {loading && (
        <div className="tg-dashboard-empty">
          Loading your analysis history...
        </div>
      )}

      {!loading && error && (
        <div className="tg-dashboard-empty">
          <p>{error}</p>
          <button
            type="button"
            className="tg-dashboard-action"
            onClick={loadHistory}
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* TEXT ANALYSIS STATISTICS */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  TEXT ANALYSIS
                </span>
                <h2>News analysis statistics</h2>
                <p>Your saved news-analysis records.</p>
              </div>

              <Link
                to="/analyze-text"
                className="tg-dashboard-link"
              >
                Analyze news ↗
              </Link>
            </div>

            <div className="tg-dashboard-stats">
              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon">▤</span>
                <p>Total scans</p>
                <h2>{totalScans}</h2>
                <small>Saved news records</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon tg-icon-fake">
                  !
                </span>
                <p>Fake predictions</p>
                <h2>{fakeScans}</h2>
                <small>Classified as Fake</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon tg-icon-true">
                  ✓
                </span>
                <p>Genuine predictions</p>
                <h2>{genuineScans}</h2>
                <small>Classified as TRUE</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon">%</span>
                <p>Average confidence</p>
                <h2>{averageConfidence}%</h2>
                <small>Across available confidence values</small>
              </article>
            </div>
          </section>

          {/* TEXT PREDICTION DISTRIBUTION */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  01 / TEXT OVERVIEW
                </span>
                <h2>Prediction distribution</h2>
                <p>Breakdown of your saved news predictions.</p>
              </div>
            </div>

            {totalScans === 0 ? (
              <div className="tg-dashboard-empty">
                No text-analysis data available yet.
                Start by analyzing a news article.
              </div>
            ) : (
              <div className="tg-dashboard-chart">
                <div className="tg-chart-label">
                  <span>
                    <i className="tg-chart-dot fake-dot" />
                    Fake predictions
                  </span>
                  <strong>
                    {fakeScans} ({fakePercentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="tg-chart-track">
                  <div
                    className="tg-chart-fill fake-fill"
                    style={{ width: `${fakePercentage}%` }}
                  />
                </div>

                <div className="tg-chart-label">
                  <span>
                    <i className="tg-chart-dot true-dot" />
                    Genuine predictions
                  </span>
                  <strong>
                    {genuineScans} ({genuinePercentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="tg-chart-track">
                  <div
                    className="tg-chart-fill true-fill"
                    style={{ width: `${genuinePercentage}%` }}
                  />
                </div>

                {unknownScans > 0 && (
                  <p className="tg-dashboard-note">
                    {unknownScans} scan(s) have an unrecognized
                    prediction label.
                  </p>
                )}
              </div>
            )}
          </section>

          {/* IMAGE ANALYSIS STATISTICS */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  IMAGE ANALYSIS
                </span>
                <h2>Image analysis statistics</h2>
                <p>
                  Overview of your AI-image detection activity.
                </p>
              </div>

              <Link
                to="/analyze-image"
                className="tg-dashboard-link"
              >
                Analyze image ↗
              </Link>
            </div>

            <div className="tg-dashboard-stats">
              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon">▧</span>
                <p>Total images</p>
                <h2>{totalImageScans}</h2>
                <small>Images analyzed</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon tg-icon-true">
                  ✓
                </span>
                <p>Low AI signal</p>
                <h2>{lowSignals}</h2>
                <small>Below 30%</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon">◉</span>
                <p>Moderate AI signal</p>
                <h2>{moderateSignals}</h2>
                <small>30% to 70%</small>
              </article>

              <article className="tg-dashboard-card">
                <span className="tg-dashboard-icon tg-icon-fake">
                  !
                </span>
                <p>High AI signal</p>
                <h2>{highSignals}</h2>
                <small>Above 70%</small>
              </article>
            </div>

            <div className="tg-dashboard-chart">
              <div className="tg-chart-label">
                <span>Average AI-generation likelihood</span>
                <strong>{averageAiLikelihood}%</strong>
              </div>

              <div className="tg-chart-track">
                <div
                  className="tg-chart-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, Number(averageAiLikelihood))
                    )}%`,
                    background: "#d97706",
                  }}
                />
              </div>
            </div>
          </section>

          {/* IMAGE SIGNAL DISTRIBUTION */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  02 / IMAGE OVERVIEW
                </span>
                <h2>AI signal distribution</h2>
                <p>Breakdown of your image-analysis results.</p>
              </div>
            </div>

            {totalImageScans === 0 ? (
              <div className="tg-dashboard-empty">
                No image-analysis data available yet.
                Start by analyzing an image.
              </div>
            ) : (
              <div className="tg-dashboard-chart">
                <div className="tg-chart-label">
                  <span>
                    <i className="tg-chart-dot true-dot" />
                    Low AI signal
                  </span>
                  <strong>
                    {lowSignals} ({lowPercentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="tg-chart-track">
                  <div
                    className="tg-chart-fill true-fill"
                    style={{ width: `${lowPercentage}%` }}
                  />
                </div>

                <div className="tg-chart-label">
                  <span>
                    <i
                      className="tg-chart-dot"
                      style={{ background: "#d97706" }}
                    />
                    Moderate AI signal
                  </span>
                  <strong>
                    {moderateSignals} (
                    {moderatePercentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="tg-chart-track">
                  <div
                    className="tg-chart-fill"
                    style={{
                      width: `${moderatePercentage}%`,
                      background: "#d97706",
                    }}
                  />
                </div>

                <div className="tg-chart-label">
                  <span>
                    <i className="tg-chart-dot fake-dot" />
                    High AI signal
                  </span>
                  <strong>
                    {highSignals} ({highPercentage.toFixed(1)}%)
                  </strong>
                </div>

                <div className="tg-chart-track">
                  <div
                    className="tg-chart-fill fake-fill"
                    style={{ width: `${highPercentage}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          {/* RECENT TEXT ACTIVITY */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  03 / TEXT ACTIVITY
                </span>
                <h2>Recent news analysis</h2>
                <p>Your latest saved news scans.</p>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="tg-dashboard-empty">
                <h3>No news scans yet</h3>
                <p>Your news-analysis history will appear here.</p>

                <Link
                  to="/analyze-text"
                  className="tg-dashboard-action"
                >
                  Start analyzing
                </Link>
              </div>
            ) : (
              <div className="tg-dashboard-activity">
                {history.slice(0, 5).map((scan) => (
                  <article
                    className="tg-dashboard-activity-item"
                    key={scan.id}
                  >
                    <div className="tg-activity-content">
                      <strong>
                        {scan.text || "News article"}
                      </strong>
                      <small>
                        {scan.date || "Date unavailable"}
                      </small>
                    </div>

                    <div className="tg-activity-result">
                      <span
                        className={
                          scan.prediction?.toLowerCase() === "fake"
                            ? "tg-activity-fake"
                            : "tg-activity-true"
                        }
                      >
                        {scan.prediction || "Unknown"}
                      </span>

                      <small>
                        {scan.confidence ?? "N/A"}% confidence
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* RECENT IMAGE ACTIVITY */}

          <section className="tg-dashboard-panel">
            <div className="tg-dashboard-heading">
              <div>
                <span className="tg-section-label">
                  04 / IMAGE ACTIVITY
                </span>
                <h2>Recent image analysis</h2>
                <p>Your latest saved image scans.</p>
              </div>
            </div>

            {imageHistory.length === 0 ? (
              <div className="tg-dashboard-empty">
                <h3>No image scans yet</h3>
                <p>Your image-analysis history will appear here.</p>

                <Link
                  to="/analyze-image"
                  className="tg-dashboard-action"
                >
                  Start image analysis
                </Link>
              </div>
            ) : (
              <div className="tg-dashboard-activity">
                {imageHistory.slice(0, 5).map((scan) => (
                  <article
                    className="tg-dashboard-activity-item"
                    key={scan.id}
                  >
                    <div className="tg-activity-content">
                      <strong>
                        {scan.fileName || "Uploaded image"}
                      </strong>
                      <small>
                        {scan.date || "Date unavailable"}
                      </small>
                    </div>

                    <div className="tg-activity-result">
                      <span
                        className={
                          scan.category === "High AI Signal"
                            ? "tg-activity-fake"
                            : "tg-activity-true"
                        }
                      >
                        {scan.category || "Unknown"}
                      </span>

                      <small>
                        {Number.isFinite(Number(scan.aiLikelihood))
                          ? `${scan.aiLikelihood}% AI likelihood`
                          : "N/A"}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* DISCLAIMER */}

          <p className="tg-dashboard-disclaimer">
            Note: These statistics represent saved machine-learning
            predictions and AI-generation likelihood estimates, not
            independently verified facts or proof of image authenticity.
            Your cloud history is associated with your account and can
            be accessed after logging in on another device.
          </p>
        </>
      )}
    </main>
  );
}

export default Dashboard;
