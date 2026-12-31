
from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import json
import urllib.request
import urllib.parse
import urllib.error
from dotenv import load_dotenv

# =========================================================
# CONFIGURATION
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

load_dotenv(os.path.join(BASE_DIR, ".env"))

GOOGLE_FACTCHECK_API_KEY = os.getenv("GOOGLE_FACTCHECK_API_KEY")

app = Flask(__name__)
CORS(app)

MODEL_PATH = os.path.join(BASE_DIR, "truthguard_model.pkl")

model = joblib.load(MODEL_PATH)


# =========================================================
# GOOGLE FACT CHECK SEARCH
# =========================================================

def search_google_factchecks(news_text):

    if not GOOGLE_FACTCHECK_API_KEY:
        return {
            "status": "not_configured",
            "message": "Google Fact Check API key is not configured.",
            "results": []
        }

    query = news_text.strip()[:500]

    params = urllib.parse.urlencode({
        "key": GOOGLE_FACTCHECK_API_KEY,
        "query": query,
        "languageCode": "en",
        "pageSize": 10
    })

    url = (
        "https://factchecktools.googleapis.com/"
        "v1alpha1/claims:search?" + params
    )

    try:
        req = urllib.request.Request(
            url,
            headers={"Accept": "application/json"}
        )

        with urllib.request.urlopen(req, timeout=15) as response:
            data = json.loads(response.read().decode("utf-8"))

        claims = data.get("claims", [])
        results = []

        for claim in claims:

            reviews = []

            for review in claim.get("claimReview", []):

                reviews.append({
                    "publisher": review.get(
                        "publisher", {}
                    ).get("name", "Unknown"),

                    "title": review.get("title", ""),

                    "rating": review.get(
                        "textualRating", "Not specified"
                    ),

                    "url": review.get("url", ""),

                    "review_date": review.get(
                        "reviewDate", ""
                    )
                })

            results.append({
                "claim": claim.get("text", ""),
                "claimant": claim.get("claimant", ""),
                "claim_date": claim.get("claimDate", ""),
                "reviews": reviews
            })

        return {
            "status": "success",
            "message": (
                "Matching fact-check records found."
                if results else
                "No matching published fact-check records found."
            ),
            "results": results
        }

    except urllib.error.HTTPError as error:

        return {
            "status": "unavailable",
            "message": (
                f"Google Fact Check API returned HTTP {error.code}."
            ),
            "results": []
        }

    except urllib.error.URLError:

        return {
            "status": "unavailable",
            "message": "Could not connect to Google Fact Check API.",
            "results": []
        }

    except Exception:

        return {
            "status": "unavailable",
            "message": "Google Fact Check search is temporarily unavailable.",
            "results": []
        }


# =========================================================
# SUSPICIOUS LANGUAGE DETECTION
# =========================================================

def detect_suspicious_language(text):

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

    vectorizer = model.named_steps["tfidf"]
    classifier = model.named_steps["classifier"]

    text_vector = vectorizer.transform([text])

    feature_names = vectorizer.get_feature_names_out()
    coefficients = classifier.coef_[0]

    present_features = text_vector.nonzero()[1]

    feature_scores = []

    for index in present_features:

        tfidf_value = text_vector[0, index]
        coefficient = coefficients[index]

        contribution = float(tfidf_value * coefficient)

        feature_scores.append({
            "word": feature_names[index],
            "score": contribution
        })

    feature_scores.sort(
        key=lambda item: abs(item["score"]),
        reverse=True
    )

    top_features = feature_scores[:8]

    return [
        {
            "word": item["word"],
            "influence": round(item["score"], 4)
        }
        for item in top_features
    ]


# =========================================================
# HOME ROUTE
# =========================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "TruthGuard ML service is running!",
        "google_factcheck_configured": bool(
            GOOGLE_FACTCHECK_API_KEY
        )
    })


# =========================================================
# PREDICTION API + GOOGLE FACT CHECK
# =========================================================

@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json(silent=True) or {}

    news_text = data.get("newsText", "")

    if not isinstance(news_text, str) or not news_text.strip():

        return jsonify({
            "error": "Please provide valid news text."
        }), 400

    # Existing ML prediction
    prediction = int(model.predict([news_text])[0])

    probabilities = model.predict_proba([news_text])[0]

    confidence = float(probabilities[prediction]) * 100

    if prediction == 1:
        label = "TRUE"
        message = "The model classified this news as TRUE."
    else:
        label = "Fake"
        message = "The model classified this news as Fake."

    if confidence >= 80:
        verification_status = "High model confidence"
        confidence_text = "high confidence"

    elif confidence >= 60:
        verification_status = "Moderate model confidence"
        confidence_text = "moderate confidence"

    else:
        verification_status = "Needs verification"
        confidence_text = "low confidence"

    # Existing explainability
    influential_features = get_influential_features(
        news_text,
        prediction
    )

    suspicious_warnings = detect_suspicious_language(
        news_text
    )

    if influential_features:

        influential_words = [
            item["word"]
            for item in influential_features[:3]
        ]

        terms_text = ", ".join(
            f'"{word}"' for word in influential_words
        )

    else:
        terms_text = "no significant terms"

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

    # New Google Fact Check integration
    google_factchecks = search_google_factchecks(news_text)

    return jsonify({

        "status": "success",

        "prediction": label,
        "confidence": round(confidence, 2),
        "message": message,

        "verification_status": verification_status,
        "explanation": explanation,

        "influential_features": influential_features,
        "suspicious_warnings": suspicious_warnings,

        "google_factchecks": google_factchecks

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
