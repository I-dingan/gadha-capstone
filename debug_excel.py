import pandas as pd

df = pd.read_excel('ash1998-Daily Statistics-20260214 (1).xlsx')
print('Columns:', df.columns.tolist())
print('\nFirst 3 rows:')
print(df.head(3))
print('\nDate column type:', type(df['Updated Time'].iloc[0]))
print('Date column sample:', df['Updated Time'].head(3).tolist())
