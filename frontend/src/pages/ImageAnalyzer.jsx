
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import "./ImageAnalyzer.css";

function ImageAnalyzer() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedImage) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(selectedImage);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [selectedImage]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    setResult(null);
    setError("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      setSelectedImage(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      event.target.value = "";
      setSelectedImage(null);
      return;
    }

    setSelectedImage(file);
  };

  // Interpret the model's AI likelihood score.
  const getInterpretation = (score) => {
    if (score < 30) {
      return {
        title: "Low AI Signal",
        description:
          "The model detected a relatively low AI-generation signal. This does not guarantee that the image is real.",
        className: "low",
      };
    }

    if (score <= 70) {
      return {
        title: "Moderate AI Signal",
        description:
          "The model detected some AI-generation patterns. Manual verification is recommended.",
        className: "moderate",
      };
    }

    return {
      title: "High AI Signal",
      description:
        "The model detected a strong AI-generation signal. Verify the image using additional sources before drawing conclusions.",
      className: "high",
    };
  };

  // Save image history to Supabase for logged-in users.
  async function saveToSupabase(scan) {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        console.error(
          "Could not get logged-in user:",
          userError.message
        );
        return;
      }

      // Logged-out users will have local history only.
      if (!user) {
        return;
      }

      const { error: insertError } = await supabase
        .from("image_analysis_history")
        .insert({
          user_id: user.id,
          analysis_data: scan,
        });

      if (insertError) {
        console.error(
          "Could not save image history to Supabase:",
          insertError.message
        );
      } else {
        console.log(
          "Image analysis saved to Supabase successfully."
        );
      }
    } catch (cloudError) {
      console.error(
        "Supabase image history error:",
        cloudError
      );
    }
  }

  const handleAnalyze = async () => {
    if (!selectedImage) {
      setError("Please select an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await fetch(
        "http://127.0.0.1:5000/api/analyze-image",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Image analysis failed.");
      }

      setResult(data);

      // Interpret the model result.
      const score = Number(data.ai_likelihood);
      const interpretation = getInterpretation(score);

      // Create image scan history record.
      const newScan = {
        id: Date.now(),
        fileName: selectedImage.name,
        aiLikelihood: score,
        category: interpretation.title,
        message: data.message || "",
        date: new Date().toLocaleString(),
      };

      // Save to existing localStorage history.
      try {
        const saved = localStorage.getItem(
          "truthguardImageHistory"
        );

        const parsed = saved ? JSON.parse(saved) : [];

        const previousHistory = Array.isArray(parsed)
          ? parsed
          : [];

        const updatedHistory = [
          newScan,
          ...previousHistory,
        ].slice(0, 10);

        localStorage.setItem(
          "truthguardImageHistory",
          JSON.stringify(updatedHistory)
        );
      } catch (storageError) {
        console.error(
          "Could not save image history:",
          storageError
        );
      }

      // Also save to Supabase for logged-in users.
      // A cloud-saving error will not interrupt image analysis.
      await saveToSupabase(newScan);

    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the image analysis service."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setPreview("");
    setResult(null);
    setError("");

    const input = document.getElementById("tg-image-upload");
    if (input) input.value = "";
  };

  const interpretation = result
    ? getInterpretation(Number(result.ai_likelihood))
    : null;

  return (
    <main className="tg-image-analyzer">
      <section className="tg-image-hero">
        <span className="tg-analyzer-eyebrow">
          <span className="tg-eyebrow-dot" />
          TRUTHGUARD / IMAGE ANALYSIS
        </span>

        <h1>
          Examine the image.
          <br />
          <span>Look beyond appearances.</span>
        </h1>

        <p>
          Upload an image to estimate whether it may have been
          generated by artificial intelligence.
        </p>
      </section>

      <section className="tg-image-grid">
        <div className="tg-panel">
          <div className="tg-panel-heading">
            <div>
              <span className="tg-section-label">
                01 / INPUT
              </span>
              <h2>Upload image</h2>
              <p>Select an image from your device.</p>
            </div>

            <span className="tg-scan-badge">
              IMAGE SCAN
            </span>
          </div>

          <label
            className="tg-image-upload"
            htmlFor="tg-image-upload"
          >
            {preview ? (
              <img
                src={preview}
                alt="Selected image preview"
                className="tg-image-preview"
              />
            ) : (
              <div className="tg-upload-placeholder">
                <span className="tg-upload-icon">↑</span>
                <h3>Choose an image</h3>
                <p>JPG, PNG or WEBP · Maximum 10 MB</p>
              </div>
            )}
          </label>

          <input
            id="tg-image-upload"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            hidden
          />

          {selectedImage && (
            <p className="tg-selected-file">
              Selected: {selectedImage.name}
            </p>
          )}

          <button
            type="button"
            className="tg-analyze-button"
            onClick={handleAnalyze}
            disabled={!selectedImage || loading}
          >
            <span>
              {loading ? "Analyzing image..." : "Analyze Image"}
            </span>

            <span className="tg-button-arrow">
              {loading ? "..." : "→"}
            </span>
          </button>

          <button
            type="button"
            className="tg-image-clear"
            onClick={handleClear}
          >
            Clear image
          </button>

          {error && (
            <div className="tg-feedback-error">
              {error}
            </div>
          )}

          <p className="tg-privacy-note">
            Your uploaded image is processed by the local
            TruthGuard image-analysis service.
          </p>
        </div>

        <div className="tg-panel tg-image-results">
          <div className="tg-panel-heading">
            <div>
              <span className="tg-section-label">
                02 / RESULTS
              </span>
              <h2>Analysis report</h2>
              <p>Your image analysis will appear here.</p>
            </div>
          </div>

          {!result ? (
            <div className="tg-image-empty">
              <div className="tg-empty-icon">◎</div>

              <h3>Waiting for image analysis</h3>

              <p>
                Upload an image and select Analyze Image to
                receive its AI-generation likelihood estimate.
              </p>
            </div>
          ) : (
            <div className="tg-image-result-content">
              <span className="tg-section-label">
                AI-GENERATION LIKELIHOOD
              </span>

              <div className="tg-image-score">
                {result.ai_likelihood}%
              </div>

              <div className="tg-image-progress">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        0,
                        Number(result.ai_likelihood)
                      )
                    )}%`,
                  }}
                />
              </div>

              <div
                className={`tg-image-interpretation ${interpretation.className}`}
              >
                <span className="tg-section-label">
                  RESULT INTERPRETATION
                </span>

                <h3>{interpretation.title}</h3>

                <p>{interpretation.description}</p>
              </div>

              <p className="tg-image-result-message">
                {result.message}
              </p>

              <div className="tg-image-disclaimer">
                <strong>Important:</strong> This percentage is
                an estimate from an AI-image detection model.
                It is not proof that an image is AI-generated
                or authentic. Results can contain false positives
                and false negatives.
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default ImageAnalyzer;
