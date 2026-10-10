from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os

app = Flask(__name__)
CORS(app)

# Load the trained TruthGuard pipeline
MODEL_PATH = os.path.join(
    os.path.dirname(__file__),
    "truthguard_model.pkl"
)

model = joblib.load(MODEL_PATH)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "TruthGuard ML service is running!"
    })


# =========================================================
# SUSPICIOUS LANGUAGE DETECTION
# =========================================================

def detect_suspicious_language(text):
    """
    Detect potentially suspicious language patterns.

    This does NOT decide whether the news is fake.
    It only identifies warning signals.
    """

    text_lower = text.lower()

    suspicious_patterns = [
        {
            "pattern": "breaking",
            "type": "Urgency",
            "message": "Urgent or breaking-news language detected."
        },
        {
            "pattern": "shocking",
            "type": "Sensational language",
            "message": "Sensational wording detected."
        },
        {
            "pattern": "100% guaranteed",
            "type": "Guarantee",
            "message": "Absolute guarantee detected."
        },
        {
            "pattern": "share immediately",
            "type": "Sharing pressure",
            "message": "Pressure to share the information immediately detected."
        },
        {
            "pattern": "share this",
            "type": "Sharing pressure",
            "message": "A request to share the information was detected."
        },
        {
            "pattern": "no application required",
            "type": "Unverified claim",
            "message": "A strong claim requiring verification was detected."
        },
        {
            "pattern": "secret",
            "type": "Suspicious wording",
            "message": "Secret or hidden-information wording detected."
        },
        {
            "pattern": "miracle cure",
            "type": "Health claim",
            "message": "Potentially exaggerated health-claim language detected."
        },
        {
            "pattern": "act now",
            "type": "Urgency",
            "message": "Urgent action language detected."
        },
        {
            "pattern": "limited time",
            "type": "Urgency",
            "message": "Limited-time pressure language detected."
        }
    ]

    warnings = []

    for item in suspicious_patterns:
        if item["pattern"] in text_lower:
            warnings.append({
                "type": item["type"],
                "matched_text": item["pattern"],
                "message": item["message"]
            })

    return warnings


# =========================================================
# INFLUENTIAL FEATURES
# =========================================================

def get_influential_features(text, prediction):
    """
    Find words from the submitted text that have the
    strongest model influence toward the predicted class.
    """

    vectorizer = model.named_steps["tfidf"]
    classifier = model.named_steps["classifier"]

    # Convert text into TF-IDF features
    text_vector = vectorizer.transform([text])

    feature_names = vectorizer.get_feature_names_out()

    # Logistic Regression coefficients
    coefficients = classifier.coef_[0]

    # Get only features actually present in this article
    present_features = text_vector.nonzero()[1]

    feature_scores = []

    for index in present_features:
        tfidf_value = text_vector[0, index]
        coefficient = coefficients[index]

        # Contribution of this feature to the prediction
        contribution = float(tfidf_value * coefficient)

        feature_scores.append({
            "word": feature_names[index],
            "score": contribution
        })

    # Sort by absolute influence
    feature_scores.sort(
        key=lambda item: abs(item["score"]),
        reverse=True
    )

    # Return top 8 influential features
    top_features = feature_scores[:8]

    return [
        {
            "word": item["word"],
            "influence": round(item["score"], 4)
        }
        for item in top_features
    ]


# =========================================================
# PREDICTION API
# =========================================================

@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json(silent=True) or {}

    news_text = data.get("newsText", "")

    # Validate input
    if not isinstance(news_text, str) or not news_text.strip():
        return jsonify({
            "error": "Please provide valid news text."
        }), 400

    # Generate prediction
    prediction = int(
        model.predict([news_text])[0]
    )

    # Generate probabilities
    probabilities = model.predict_proba([news_text])[0]

    confidence = float(
        probabilities[prediction]
    ) * 100

    # Prediction label
    if prediction == 1:
        label = "TRUE"
        message = "The model classified this news as TRUE."
    else:
        label = "Fake"
        message = "The model classified this news as Fake."

    # Verification status
    if confidence >= 80:
        verification_status = "High model confidence"
    elif confidence >= 60:
        verification_status = "Moderate model confidence"
    else:
        verification_status = "Needs verification"

    # Confidence description
    if confidence >= 80:
        confidence_text = "high confidence"
    elif confidence >= 60:
        confidence_text = "moderate confidence"
    else:
        confidence_text = "low confidence"

    # Get influential features
    influential_features = get_influential_features(
        news_text,
        prediction
    )

    # Detect suspicious language patterns
    suspicious_warnings = detect_suspicious_language(
        news_text
    )

    # Prepare influential terms for explanation
    if influential_features:

        influential_words = [
            item["word"]
            for item in influential_features[:3]
        ]

        terms_text = ", ".join(
            f'"{word}"'
            for word in influential_words
        )

    else:
        terms_text = "no significant terms"

    # Generate dynamic explanation
    if prediction == 0:

        explanation = (
            f"The model classified this content as Fake with "
            f"{round(confidence, 2)}% {confidence_text}. "
            f"The terms {terms_text} had notable influence on "
            "the model's prediction. The prediction is based on "
            "language patterns learned from the training dataset. "
            "Verify the claim using reliable sources before "
            "considering the information factual."
        )

    else:

        explanation = (
            f"The model classified this content as TRUE with "
            f"{round(confidence, 2)}% {confidence_text}. "
            f"The terms {terms_text} had notable influence on "
            "the model's prediction. The prediction is based on "
            "language patterns learned from the training dataset. "
            "This does not guarantee that the claim is factually "
            "correct, so important claims should still be verified "
            "using reliable sources."
        )

    # Final response
    return jsonify({
        "status": "success",
        "prediction": label,
        "confidence": round(confidence, 2),
        "message": message,
        "verification_status": verification_status,
        "explanation": explanation,
        "influential_features": influential_features,
        "suspicious_warnings": suspicious_warnings
    })


# =========================================================
# START FLASK SERVER
# =========================================================

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=8000,
        debug=True
    )