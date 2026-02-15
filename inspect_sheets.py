import pandas as pd
import json

file_name = 'ash1998-Daily Statistics-20260214 (1).xlsx'
try:
    xl = pd.ExcelFile(file_name)
    print(f"Sheets: {xl.sheet_names}")
    for sheet in xl.sheet_names:
        df = xl.parse(sheet)
        print(f"\nSheet: {sheet}")
        print(f"Rows: {len(df)}")
        print(f"Columns: {df.columns.tolist()}")
        print("First row data:")
        print(df.head(1).to_dict(orient='records'))
except Exception as e:
    print(f"Error: {e}")
