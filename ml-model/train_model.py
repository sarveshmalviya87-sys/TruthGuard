
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

# 1. Load the dataset
print("Loading IFND dataset...")

try:
    df = pd.read_csv(
        "IFND.csv/IFND.csv",
        encoding="utf-8"
    )
except UnicodeDecodeError:
    print("UTF-8 decoding failed. Trying latin-1 encoding...")
    df = pd.read_csv(
        "IFND.csv/IFND.csv",
        encoding="latin-1"
    )

# 2. Keep only the columns needed for classification
df = df[["Statement", "Label"]].copy()

# 3. Clean text and labels
df["Statement"] = df["Statement"].astype(str).str.strip()
df["Label"] = df["Label"].astype(str).str.strip().str.lower()

df = df[
    (df["Statement"] != "") &
    (df["Statement"].str.lower() != "nan") &
    (df["Label"].isin(["true", "fake"]))
].copy()

# Convert labels:
# TRUE = 1
# Fake = 0
df["Label"] = df["Label"].map({
    "true": 1,
    "fake": 0
})

# Remove any rows that could not be mapped
df = df.dropna(subset=["Label"])

X = df["Statement"]
y = df["Label"].astype(int)

print("\nDataset prepared.")
print("Total usable records:", len(df))
print("\nLabel distribution:")
print(y.value_counts().rename(index={1: "TRUE", 0: "Fake"}))

# 4. Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# 5. Build the ML pipeline
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            stop_words="english",
            max_features=100000,
            ngram_range=(1, 2),
            min_df=2
        )
    ),
    (
        "classifier",
       LogisticRegression(
    max_iter=1000,
    random_state=42,
    class_weight="balanced"
)
    )
])

# 6. Train the model
print("\nTraining the TruthGuard model...")
model.fit(X_train, y_train)
print("Model classes:", model.named_steps["classifier"].classes_)

print("Training completed!")

# 7. Evaluate the model on the held-out test set
print("\nEvaluating model...")

y_pred = model.predict(X_test)

accuracy = accuracy_score(y_test, y_pred)

print(f"\nTest accuracy: {accuracy:.4f}")
print(f"Test accuracy percentage: {accuracy * 100:.2f}%")

print("\nClassification report:")
print(
    classification_report(
        y_test,
        y_pred,
        labels=[0, 1],
        target_names=["Fake", "TRUE"],
        zero_division=0
    )
)

print("\nConfusion matrix:")
print(
    confusion_matrix(
        y_test,
        y_pred,
        labels=[0, 1]
    )
)

# 8. Save the trained model
joblib.dump(model, "truthguard_model.pkl")

print("\nModel saved as truthguard_model.pkl")
print("TruthGuard model training process finished.")