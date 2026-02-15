import pandas as pd

files = [
    'ash1998-Daily Statistics-20260214 (1).xlsx',
    'ash1998-Monthly Statistics-20260214.xlsx',
    'ash1998-Yearly Statistics-20260214.xlsx'
]

for f in files:
    try:
        df = pd.read_excel(f)
        print(f"\n--- File: {f} ---")
        print(f"Columns: {df.columns.tolist()}")
        print("First row:")
        print(df.head(1).to_dict(orient='records'))
    except Exception as e:
        print(f"Error reading {f}: {e}")
