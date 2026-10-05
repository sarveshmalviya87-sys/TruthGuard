import joblib

model = joblib.load("truthguard_model.pkl")

test_sentences = [
    "The Moon is made entirely of chocolate and is covered with strawberry syrup.",
    "Water freezes at 0 degrees Celsius under standard atmospheric pressure.",
    "Elephants can fly naturally without wings.",
    "The Earth revolves around the Sun.",
    "Humans can breathe normally underwater without any equipment."
]

for text in test_sentences:
    prediction = model.predict([text])[0]
    probabilities = model.predict_proba([text])[0]

    print("\nText:", text)
    print("Prediction:", prediction)
    print("Fake probability:", round(probabilities[0] * 100, 2), "%")
    print("TRUE probability:", round(probabilities[1] * 100, 2), "%")