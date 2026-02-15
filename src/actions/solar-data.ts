"use server";

import {
    getStationList,
    getDeviceList,
    getRealTimeData,
    getStationHistory
} from "@/lib/solarman";
import path from "path";
import fs from "fs";
import { getSimulatedRealTimeData } from "@/lib/data-simulation";

const USE_SIMULATION = false;

const DEVICE_SN = "154782211070033";
const REVENUE_PER_KWH = 8;

// =============================
// DASHBOARD FROM DEVICE SN
// =============================
export async function getDashboardData() {
    try {
        let inverterData;
        try {
            inverterData = await getRealTimeData(DEVICE_SN);
        } catch (apiError) {
            console.warn("[Dashboard] Solarman API failed, falling back to simulation:", apiError);
            inverterData = await getSimulatedRealTimeData(DEVICE_SN);
        }

        if (!inverterData || !inverterData.dataList) {
            console.error("[Dashboard] Inverter data or dataList is missing:", inverterData);
            return { error: "No inverter data received." };
        }

        // Flatten Solarman key/value structure
        const metrics: Record<string, any> = {};
        inverterData.dataList.forEach((item: any) => {
            metrics[item.key] = item.value;
        });

        // console.log("[Dashboard] Extracted Metrics:", metrics);

        const currentPower = metrics.APo_t1 ? parseFloat(metrics.APo_t1) / 1000 : 0;
        const dailyYield = metrics.Etdy_ge1 ? parseFloat(metrics.Etdy_ge1) : 0;

        return {
            success: true,
            data: {
                name: "Solar Inverter",
                deviceSn: DEVICE_SN,

                // realtime - convert Watts to kW
                currentPower,
                dcPower: metrics.DPi_t1 ? parseFloat(metrics.DPi_t1) / 1000 : 0,
                inverterTemp: metrics.INV_T0 ? parseFloat(metrics.INV_T0) : null,

                pv1Voltage: metrics.DV1 ? parseFloat(metrics.DV1) : null,
                pv2Voltage: metrics.DV2 ? parseFloat(metrics.DV2) : null,
                pv1Current: metrics.DC1 ? parseFloat(metrics.DC1) : null,
                pv2Current: metrics.DC2 ? parseFloat(metrics.DC2) : null,
                pv1Power: metrics.DP1 ? parseFloat(metrics.DP1) / 1000 : null,
                pv2Power: metrics.DP2 ? parseFloat(metrics.DP2) / 1000 : null,

                // yield & energy
                dailyYield,
                monthlyEnergy: metrics.Emon1 ? parseFloat(metrics.Emon1) : null,
                yearlyEnergy: metrics.Eyr1 ? parseFloat(metrics.Eyr1) : null,
                totalEnergy: metrics.Et_ge0 ? parseFloat(metrics.Et_ge0) : null,

                // Flow data (for PowerFlow component)
                flow: {
                    pvPower: currentPower,
                    loadPower: 1.2,
                    gridPower: metrics.S_PGt1 ? parseFloat(metrics.S_PGt1) / 1000 : 0,
                    batteryPower: 0,
                    batterySoC: 85,
                },

                gridStatus: "Active",
                lastUpdateTime: new Date().toISOString()
            },
            raw: inverterData
        };
    } catch (err: any) {
        console.error("Realtime SN dashboard error:", err.response?.data || err.message);
        return { error: "Failed to fetch inverter realtime data." };
    }
}

// =============================
// HISTORICAL
// =============================
export async function getHistoricalData() {
    const stationData = await getStationList();
    const station = stationData?.stationList?.[0];

    if (!station) return { daily: [], monthly: [], yearly: [] };

    const now = new Date();
    const currentYear = now.getFullYear().toString();
    const today = now.toISOString().split("T")[0];
    const thirtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split("T")[0];

    const startMonth = `${currentYear}-01`;
    const endMonth = `${currentYear}-12`;
    const startYear = (new Date().getFullYear() - 5).toString();

    const [daily, monthly, yearly] = await Promise.all([
        getStationHistory(station.id, thirtyDaysAgo, today, 2),
        getStationHistory(station.id, startMonth, endMonth, 3),
        getStationHistory(station.id, startYear, currentYear, 4)
    ]);

    const dailyList = daily?.stationDataItems || [];
    const monthlyList = monthly?.stationDataItems || [];
    const yearlyList = yearly?.stationDataItems || [];

    const mapData = (item: any, type: 'day' | 'month' | 'year') => {
        const production = item.generationValue || item.value || 0;
        return {
            date: item.time || (type === 'day' ? `${item.year}-${item.month}-${item.day}` :
                type === 'month' ? `${item.year}-${item.month}` : item.year),
            production,
            revenue: production * REVENUE_PER_KWH,
            co2: production * 0.7
        };
    };

    return {
        daily: dailyList.map((i: any) => mapData(i, 'day')),
        monthly: monthlyList.map((i: any) => mapData(i, 'month')),
        yearly: yearlyList.map((i: any) => mapData(i, 'year'))
    };
}

// =============================
// CHARTS
// =============================
export async function getDashboardCharts() {
    const stationData = await getStationList();
    const station = stationData?.stationList?.[0];

    if (!station) {
        console.warn("[Dashboard Charts] No station found for charts");
        return { powerCurve: [], dailyStats: [] };
    }

    const today = new Date().toISOString().split("T")[0];
    const firstOfMonth = today.substring(0, 8) + "01";

    const [history, stats] = await Promise.all([
        getStationHistory(station.id, today, today, 1),
        getStationHistory(station.id, firstOfMonth, today, 2)
    ]);

    const historyList = history?.stationDataItems || [];
    const statsList = stats?.stationDataItems || [];

    return {
        powerCurve:
            historyList.map((i: any) => {
                const date = new Date(i.dateTime * 1000);
                const timeStr = date.toLocaleTimeString("en-US", {
                    hour12: false,
                    hour: "2-digit",
                    minute: "2-digit"
                });
                return {
                    time: timeStr,
                    power: (i.generationPower || 0) / 1000
                };
            }) || [],
        dailyStats:
            statsList.map((i: any) => ({
                date: `${i.year}-${String(i.month).padStart(2, '0')}-${String(i.day).padStart(2, '0')}`,
                yield: i.generationValue || i.value || 0,
                revenue: (i.generationValue || i.value || 0) * REVENUE_PER_KWH
            })) || []
    };
}

export async function getSystemDevices() {
    try {
        const stationData = await getStationList();
        const station = stationData?.stationList?.[0];

        if (station) {
            const deviceData = await getDeviceList(station.id);
            if (deviceData.deviceList && deviceData.deviceList.length > 0) {
                return deviceData.deviceList;
            }
        }
    } catch (error) {
        console.warn("Failed to fetch device list from API, checking hardcoded device...", error);
    }

    // Fallback: If API list fails or is empty, use the hardcoded SN
    // Verify if it's online by fetching real-time data
    try {
        await getRealTimeData(DEVICE_SN);
        return [{
            id: 99999,
            deviceSn: DEVICE_SN,
            deviceName: "Hybrid Inverter (Main)",
            deviceType: "INVERTER",
            status: 1, // Online
            productName: "Solarman Inverter"
        }];
    } catch (e) {
        return [{
            id: 99999,
            deviceSn: DEVICE_SN,
            deviceName: "Hybrid Inverter",
            deviceType: "INVERTER",
            status: 2, // Offline
            productName: "Solarman Inverter"
        }];
    }
}

// =============================
// FORECAST (placeholder until AI/weather added)
// =============================
export async function getForecastData() {
    try {
        const cwd = process.cwd();
        const forecastPath = path.join(cwd, "forecast_output.json");

        if (fs.existsSync(forecastPath)) {
            const data = JSON.parse(fs.readFileSync(forecastPath, 'utf-8'));
            console.log("[Forecast] Successfully loaded SARIMAX forecast");
            return {
                todayExpected: data.todayExpected || 0,
                tomorrowForecast: data.tomorrowForecast || 0,
                next7DaysAvg: data.next7DaysAvg || 0,
                modelInfo: data.modelInfo || { method: "SARIMAX" }
            };
        }

        console.warn("[Forecast] No forecast file found. Using placeholder zeros.");
        return {
            todayExpected: 0,
            tomorrowForecast: 0,
            next7DaysAvg: 0,
            error: "Forecast file not found"
        };
    } catch (error) {
        console.error("Forecast server action error:", error);
        return {
            todayExpected: 0,
            tomorrowForecast: 0,
            next7DaysAvg: 0,
            error: "Error processing forecast"
        };
    }
}

// =============================
// WEATHER & AI ANALYSIS
// =============================
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function getWeatherData() {
    try {
        // Kadampattukonam coordinates
        const lat = 8.797;
        const lon = 76.769;

        const params = new URLSearchParams({
            latitude: lat.toString(),
            longitude: lon.toString(),
            current: "temperature_2m,cloud_cover,rain,showers,weather_code,is_day,relative_humidity_2m,wind_speed_10m",
            daily: "sunrise,sunset,temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code",
            timezone: "auto"
        });

        const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
        console.log("[Weather] Fetching from:", url);

        const res = await fetch(url, { next: { revalidate: 300 } }); // Cache for 5 mins
        if (!res.ok) {
            const txt = await res.text();
            console.error("[Weather] Fetch failed:", res.status, res.statusText, txt);
            throw new Error("Failed to fetch weather data: " + txt);
        }

        const data = await res.json();
        const current = data.current;
        const daily = data.daily;

        return {
            temperature: current.temperature_2m,
            cloudCover: current.cloud_cover,
            // Irradiance not available in 'current', using cloud cover as proxy
            irradiance: null,
            rain: current.rain + current.showers,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            weatherCode: current.weather_code,
            sunrise: daily.sunrise[0],
            sunset: daily.sunset[0],
            isDay: current.is_day,
            dailyForecast: daily.time.map((t: string, i: number) => ({
                date: t,
                maxTemp: daily.temperature_2m_max[i],
                minTemp: daily.temperature_2m_min[i],
                rain: daily.precipitation_sum[i],
                code: daily.weather_code[i]
            }))
        };
    } catch (error) {
        console.error("[Weather] Error fetching data:", error);
        return null;
    }
}


export async function analyzeInverterPerformance() {
    try {
        // 1. Get Realtime System Data
        const dashboard = await getDashboardData();
        if (dashboard.error || !dashboard.data) {
            return { error: "Could not fetch inverter data for analysis." };
        }

        const solarData = dashboard.data;
        const currentPowerKw = solarData.currentPower;
        const capacityKw = 10.0; // Assuming 10kW capacity
        const efficiency = capacityKw > 0 ? (currentPowerKw / capacityKw) * 100 : 0;

        // 2. Get Weather Data
        const weather = await getWeatherData();

        if (!weather) {
            return { error: "Could not fetch weather data for analysis." };
        }

        // 3. Prepare Prompt for Gemini
        const prompt = `
        Act as a solar energy expert. Analyze the current performance of a residential solar inverter system at Kadampattukonam (Lat: 8.797, Lon: 76.769).
        
        **System Status:**
        - Current Output: ${currentPowerKw.toFixed(2)} kW
        - System Capacity: ${capacityKw} kW
        - Efficiency: ${efficiency.toFixed(1)}%
        - Daily Yield So Far: ${solarData.dailyYield} kWh
        
        **Weather Conditions:**
        - Temperature: ${weather.temperature}°C
        - Cloud Cover: ${weather.cloudCover}%
        - Irradiance: ${weather.irradiance} W/m²
        - Rain: ${weather.rain} mm
        - Is Day: ${weather.isDay === 1 ? "Yes" : "No"}
        
        **Task:**
        1. Determine if the system is performing as expected given the weather.
        2. If output is low, explain why (e.g., high cloud cover, rain, night time).
        3. If output is good, mention it.
        4. Keep the response concise (max 3 sentences).
        `;

        // 4. Call Gemini
        const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
        if (!apiKey) {
            console.warn("Gemini API Key missing");
            return {
                analysis: "AI Analysis unavailable: API Key not configured. Please add GOOGLE_GEMINI_API_KEY to .env.local",
                weather: weather
            };
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return {
            analysis: text,
            weather: weather,
            efficiency: efficiency
        };

    } catch (error: any) {
        if (error.message?.includes("429") || error.status === 429) {
            console.warn("[Gemini] Rate limit exceeded (429). Returning valid weather data.");
            return { analysis: "The AI is currently busy (Rate Limit Exceeded). Please try again in a minute.", weather: await getWeatherData(), efficiency: 0 };
        }
        console.error("[Gemini] Analysis error:", error);
        return { error: "Failed to generate AI analysis." };
    }
}

