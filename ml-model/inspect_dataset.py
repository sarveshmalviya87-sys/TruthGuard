
import pandas as pd

# Load the dataset
try:
    df = pd.read_csv("IFND.csv/IFND.csv", encoding="utf-8")
except UnicodeDecodeError:
   df = pd.read_csv("IFND.csv/IFND.csv", encoding="latin-1")
# Display basic information
print("\n========== DATASET SHAPE ==========")
print("Rows and columns:", df.shape)

print("\n========== COLUMN NAMES ==========")
print(df.columns.tolist())

print("\n========== FIRST 5 ROWS ==========")
print(df.head())

print("\n========== DATASET INFORMATION ==========")
df.info()

print("\n========== MISSING VALUES ==========")
print(df.isnull().sum())

print("\n========== LABEL DISTRIBUTION ==========")
for column in df.columns:
    if "label" in column.lower():
        print(df[column].value_counts(dropna=False))