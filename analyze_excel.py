import pandas as pd
import os
import glob

# Find all xlsx files
files = glob.glob("*Daily Statistics*.xlsx")

for f in files:
    print(f"\n{'='*50}")
    print(f"File: {f}")
    print(f"{'='*50}")
    try:
        df = pd.read_excel(f)
        print("Columns:", df.columns.tolist())
        print("\nFirst 5 rows:")
        print(df.head(5).to_string())
        print("\nData Types:")
        print(df.dtypes)
    except Exception as e:
        print(f"Error reading {f}: {e}")
