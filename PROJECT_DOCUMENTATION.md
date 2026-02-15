# Solar Analytics Dashboard with Gemini AI & Weather Integration

## Project Overview

This project is a **Smart Solar Analytics Dashboard** built with **Next.js**. It monitors real-time solar inverter data, provides historical performance tracking, and integrates **Google Gemini AI** with **Open-Meteo Weather Data** to deliver intelligent insights into system efficiency.

The system is designed to provide actionable intelligence, correlating weather conditions (temperature, cloud cover, rain) with solar production to help users understand *why* their system is performing the way it is.

## Key Features

### 1. Real-time Monitoring & Visualization
-   **Live Power Output**: Instantaneous power generation (kW) from the inverter.
-   **Energy Flow Diagram**: Visual representation of energy flow between Grid, Home, Solar, and Battery.
-   **Daily Yield & Revenue**: Tracks cumulative production and estimated financial savings.
-   **CO2 Offset**: Calculates environmental impact.

### 2. Smart Analysis (Gemini 2.0 Flash)
-   **AI-Driven Insights**: Uses Google's **Gemini 2.0 Flash** model to analyze current performance.
-   **Context-Aware**: The AI receives real-time data:
    -   *System Capacity*
    -   *Current Output*
    -   *Weather Conditions* (from Open-Meteo)
-   **Output**: Generates a concise summary explaining performance (e.g., "Output is low due to 100% cloud cover and rain.").
-   **Rate Limit Handling**: Gracefully handles API quotas with user-friendly messages.

### 3. Hyper-Local Weather Integration
-   **Service**: Open-Meteo API (No API key required).
-   **Location**: Configured for **Kadampattukonam** (Lat: 8.797, Lon: 76.769).
-   **Metrics Tracked**:
    -   Temperature (°C)
    -   Cloud Cover (%)
    -   Rain (mm)
    -   Day/Night status

### 4. Dedicated Analysis Board
-   **Unified View**: Combines AI insights with detailed environmental data.
-   **Sun Schedule**: Visual sunrise and sunset times.
-   **7-Day Forecast**: Predictive solar conditions to help plan energy usage.

### 5. Device Monitoring
-   **Inventory**: Lists all connected loggers and inverters.
-   **Status Analysis**: Checks online/offline status and reports last connection times.

### 6. Robust Data Handling
-   **Solarman API Integration**: Direct connection to solar inverter data logger.
-   **Simulation Fallback**: Automatically switches to simulated data if the API is unreachable (e.g., device offline), ensuring the dashboard never breaks.
-   **Caching**: Smart caching for weather data (5 minutes) and API tokens to optimize performance.

### 7. Advanced Charting
-   **Power Curve**: 24-hour detailed generation curve.
-   **Historical Trends**: Interactive charts for daily, monthly, and yearly production.

---

## Technical Architecture

### Tech Stack
-   **Frontend**: Next.js (App Router), React, Material UI (MUI), Recharts
-   **Backend Logic**: Next.js Server Actions (`src/actions`)
-   **AI**: Google Generative AI SDK (`@google/generative-ai`)
-   **Data Fetching**: Axios, Native Fetch
-   **Language**: TypeScript

### Architecture Diagram
```mermaid
graph TD
    User[User Dashboard] -->|View| Page[src/app/page.tsx]
    
    subgraph Frontend Components
        Page --> SmartAnalysis[SmartAnalysis.tsx]
        Page --> PowerFlow[PowerFlow.tsx]
        Page --> Charts[Recharts Components]
    end

    subgraph Backend Actions [src/actions/solar-data.ts]
        SmartAnalysis -->|Invoke| AnalyzeAction[analyzeInverterPerformance]
        Page -->|Invoke| DashboardAction[getDashboardData]
    end

    subgraph External APIs
        AnalyzeAction -->|Weather| OpenMeteo[Open-Meteo API]
        AnalyzeAction -->|AI Analysis| Gemini[Google Gemini API]
        DashboardAction -->|Inverter Data| Solarman[Solarman Smart API]
    end

    subgraph Utilities
        Solarman --> SolarmanLib[src/lib/solarman.ts]
        SolarmanLib -->|Fallback| SimulationLib[src/lib/data-simulation.ts]
    end
```

---

## Folder Structure

-   **`src/app`**: Main application routes.
    -   `page.tsx`: The primary dashboard.
    -   `analysis/page.tsx`: Detailed AI & Weather analysis.
    -   `devices/page.tsx`: Connected devices list.
-   **`src/actions`**: Server Actions.
    -   `solar-data.ts`: Core logic for fetching data, calling Gemini, and Open-Meteo.
-   **`src/components`**: React components.
    -   `SmartAnalysis.tsx`: The UI card for AI insights.
    -   `DeviceList.tsx`: Component for rendering device inventory.
    -   `dashboard/`: Sub-components for specific dashboard widgets.
-   **`src/lib`**: Utility libraries.
    -   `solarman.ts`: Client for the Solarman API (Authentication, Device Data, History).
    -   `data-simulation.ts`: Mock data generator for fallback scenarios.

---

## Configuration

The project uses a `.env.local` file for secure configuration:

```bash
# Solarman API Credentials
SOLARMAN_APP_ID="your_app_id"
SOLARMAN_APP_SECRET="your_app_secret"
SOLARMAN_USERNAME="your_email"
SOLARMAN_PASSWORD="your_password"
SOLARMAN_API_URL="https://globalapi.solarmanpv.com"

# Google Gemini API
GOOGLE_GEMINI_API_KEY="your_gemini_api_key"
```

## Setup & Running

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Dev Server**:
    ```bash
    npm run dev
    ```
3.  **Build**:
    ```bash
    npm run build
    ```
