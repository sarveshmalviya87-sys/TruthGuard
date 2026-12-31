
import re
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score
)

DATASET_PATH = "IFND_cleaned.csv"
MODEL_OUTPUT = "truthguard_candidate.pkl"

print("=" * 55)
print("TRUTHGUARD FINAL CANDIDATE TRAINING")
print("=" * 55)

# 1. Load cleaned dataset
print("\nLoading cleaned dataset...")

df = pd.read_csv(DATASET_PATH)

df = df[["Statement", "Label", "Web_Clean"]].copy()

# 2. Clean text and labels
df["Statement"] = df["Statement"].fillna("").astype(str).str.strip()
df["Label"] = df["Label"].fillna("").astype(str).str.strip().str.lower()

df = df[
    (df["Statement"] != "") &
    (df["Label"].isin(["true", "fake"]))
].copy()

df["Label"] = df["Label"].map({
    "true": 1,
    "fake": 0
})

# 3. Normalize statements to identify duplicates
def normalize_text(text):
    text = text.lower()
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"[^\w\s]", "", text)
    return text.strip()

df["Normalized_Statement"] = df["Statement"].apply(normalize_text)

# Remove empty normalized statements
df = df[df["Normalized_Statement"] != ""].copy()

# Remove conflicting duplicate statements
label_counts = df.groupby("Normalized_Statement")["Label"].nunique()

conflicting = label_counts[label_counts > 1].index

print("Conflicting statement groups removed:", len(conflicting))

df = df[
    ~df["Normalized_Statement"].isin(conflicting)
].copy()

# Keep one record per normalized statement
df = df.drop_duplicates(
    subset=["Normalized_Statement"]
).reset_index(drop=True)

print("\nFinal dataset size:", len(df))

print("\nLabel distribution:")
print(
    df["Label"]
    .value_counts()
    .rename(index={1: "TRUE", 0: "Fake"})
)

# 4. Split unique statements
X = df["Statement"]
y = df["Label"].astype(int)

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining records:", len(X_train))
print("Testing records:", len(X_test))

# 5. Build candidate model
model = Pipeline([
    (
        "tfidf",
        TfidfVectorizer(
            stop_words="english",
            max_features=100000,
            ngram_range=(1, 2),
            min_df=2,
            sublinear_tf=True
        )
    ),
    (
        "classifier",
        LogisticRegression(
            max_iter=1500,
            random_state=42,
            class_weight="balanced",
            C=1.0
        )
    )
])

# 6. Train
print("\nTraining candidate model...")

model.fit(X_train, y_train)

print("Training completed.")

# 7. Evaluate
print("\nEvaluating candidate model...")

y_pred = model.predict(X_test)

print("\nAccuracy:",
      f"{accuracy_score(y_test, y_pred) * 100:.2f}%")

print("Balanced accuracy:",
      f"{balanced_accuracy_score(y_test, y_pred) * 100:.2f}%")

print("Macro F1:",
      f"{f1_score(y_test, y_pred, average='macro'):.4f}")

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

# 8. Save as candidate, not production model
joblib.dump(model, MODEL_OUTPUT)

print("\nCandidate saved as:", MODEL_OUTPUT)

print("\nIMPORTANT:")
print("The existing production model was NOT replaced.")
print("Unseen-publisher evaluation is still required.")

print("\nTraining process finished.")
