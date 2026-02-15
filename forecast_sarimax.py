import pandas as pd
import numpy as np
from statsmodels.tsa.statespace.sarimax import SARIMAX
import json
import warnings
warnings.filterwarnings('ignore')

# Configuration
DAILY_STATS_FILE = "ash1998-Daily Statistics-20260214 (1).xlsx"
OUTPUT_FILE = "forecast_output.json"

def train_and_forecast():
    """
    Train SARIMAX model on historical daily production data and generate forecast.
    """
    print("[SARIMAX] Loading historical data...")
    
    # Load daily statistics
    df = pd.read_excel(DAILY_STATS_FILE)
    
    # Convert 'Updated Time' to datetime and set as index
    df['Updated Time'] = pd.to_datetime(df['Updated Time'])
    df = df.sort_values('Updated Time')
    df.set_index('Updated Time', inplace=True)
    
    # Extract the production column
    production = df['Production-Today(kWh)'].dropna()
    
    print(f"[SARIMAX] Training on {len(production)} days of data...")
    print(f"[SARIMAX] Date range: {production.index[0]} to {production.index[-1]}")
    
    # Train SARIMAX model
    # Order: (p, d, q) - AR order, differencing, MA order
    # Seasonal order: (P, D, Q, s) - seasonal AR, seasonal differencing, seasonal MA, seasonality period
    # Using weekly seasonality (s=7)
    try:
        model = SARIMAX(
            production,
            order=(1, 1, 1),
            seasonal_order=(1, 1, 1, 7),
            enforce_stationarity=False,
            enforce_invertibility=False
        )
        
        results = model.fit(disp=False)
        print("[SARIMAX] Model trained successfully!")
        
        # Generate 7-day forecast
        forecast_steps = 7
        forecast = results.forecast(steps=forecast_steps)
        
        # Prepare output
        output = {
            "todayExpected": round(float(production.iloc[-1]), 2),
            "tomorrowForecast": round(float(forecast.iloc[0]), 2),
            "next7Days": [round(float(x), 2) for x in forecast.values],
            "next7DaysAvg": round(float(forecast.mean()), 2),
            "generatedAt": pd.Timestamp.now().isoformat(),
            "modelInfo": {
                "order": "(1,1,1)",
                "seasonal_order": "(1,1,1,7)",
                "training_samples": len(production)
            }
        }
        
        # Save to JSON
        with open(OUTPUT_FILE, 'w') as f:
            json.dump(output, f, indent=2)
        
        print(f"[SARIMAX] Forecast saved to {OUTPUT_FILE}")
        print(f"[SARIMAX] Tomorrow's forecast: {output['tomorrowForecast']} kWh")
        print(f"[SARIMAX] 7-day average: {output['next7DaysAvg']} kWh")
        
        return output
        
    except Exception as e:
        print(f"[SARIMAX] Error training model: {e}")
        print("[SARIMAX] Falling back to simple average...")
        
        # Fallback: simple average
        avg = production.tail(7).mean()
        output = {
            "todayExpected": round(float(production.iloc[-1]), 2),
            "tomorrowForecast": round(float(avg), 2),
            "next7Days": [round(float(avg), 2)] * 7,
            "next7DaysAvg": round(float(avg), 2),
            "generatedAt": pd.Timestamp.now().isoformat(),
            "modelInfo": {
                "method": "simple_average_fallback",
                "training_samples": len(production)
            }
        }
        
        with open(OUTPUT_FILE, 'w') as f:
            json.dump(output, f, indent=2)
        
        return output

if __name__ == "__main__":
    train_and_forecast()
