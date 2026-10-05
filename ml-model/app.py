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

    # Get influential features
    influential_features = get_influential_features(
        news_text,
        prediction
    )

    return jsonify({
        "status": "success",
        "prediction": label,
        "confidence": round(confidence, 2),
        "message": message,
        "verification_status": verification_status,
        "influential_features": influential_features
    })


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=8000,
        debug=True
    )