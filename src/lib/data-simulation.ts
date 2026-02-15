import path from "path";
import * as XLSX from "xlsx";
import fs from "fs";

// Configuration
const DETAILED_DATA_FILE = "ash1998-Detailed Data-20260214.xlsx";
const DAILY_STATS_FILE = "ash1998-Daily Statistics-20260214 (1).xlsx";
const MONTHLY_STATS_FILE = "ash1998-Monthly Statistics-20260214.xlsx";
const YEARLY_STATS_FILE = "ash1998-Yearly Statistics-20260214.xlsx";

interface DetailedRow {
    "Plant Name": string;
    "Updated Time": string;
    "Time Zone": string;
    "Production Power(W)": number;
}

interface DailyRow {
    "Plant Name": string;
    "Updated Time": string;
    "Time Zone": string;
    "Production-Today(kWh)": number;
}

interface MonthlyRow {
    "Plant Name": string;
    "Updated Time": string;
    "Time Zone": string;
    "Production-This Month(kWh)": number;
}

interface YearlyRow {
    "Plant Name": string;
    "Updated Time": any;
    "Time Zone": string;
    "Production-This Year(kWh)": number;
}

// In-memory cache
let cachedDetailedData: DetailedRow[] | null = null;
let cachedDailyData: DailyRow[] | null = null;
let cachedMonthlyData: MonthlyRow[] | null = null;
let cachedYearlyData: YearlyRow[] | null = null;

function loadExcelData() {
    const cwd = process.cwd();

    // Load Detailed Data
    if (!cachedDetailedData || cachedDetailedData.length === 0) {
        try {
            const detailedPath = path.join(cwd, DETAILED_DATA_FILE);
            if (fs.existsSync(detailedPath)) {
                // Use fs.readFileSync as it can sometimes bypass certain library-specific lock issues
                const fileBuffer = fs.readFileSync(detailedPath);
                const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                const data = XLSX.utils.sheet_to_json<DetailedRow>(workbook.Sheets[sheetName]);
                cachedDetailedData = data;
                console.log(`[Simulation] Successfully loaded ${data.length} rows from detailed data.`);
            }
        } catch (error: any) {
            console.error(`[Simulation] Error loading detailed data:`, error.message);
            cachedDetailedData = [];
        }
    }

    // Load Daily Data
    if (!cachedDailyData || cachedDailyData.length === 0) {
        try {
            const dailyPath = path.join(cwd, DAILY_STATS_FILE);
            if (fs.existsSync(dailyPath)) {
                const fileBuffer = fs.readFileSync(dailyPath);
                const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                const data = XLSX.utils.sheet_to_json<DailyRow>(workbook.Sheets[sheetName]);
                cachedDailyData = data;
                console.log(`[Simulation] Successfully loaded ${data.length} rows from daily stats.`);
            }
        } catch (error: any) {
            console.error(`[Simulation] Error loading daily stats:`, error.message);
            cachedDailyData = [];
        }
    }

    // Load Monthly Data
    if (!cachedMonthlyData || cachedMonthlyData.length === 0) {
        try {
            const monthlyPath = path.join(cwd, MONTHLY_STATS_FILE);
            if (fs.existsSync(monthlyPath)) {
                const fileBuffer = fs.readFileSync(monthlyPath);
                const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                const data = XLSX.utils.sheet_to_json<MonthlyRow>(workbook.Sheets[sheetName]);
                cachedMonthlyData = data;
                console.log(`[Simulation] Successfully loaded ${data.length} rows from monthly stats.`);
            }
        } catch (error: any) {
            console.error(`[Simulation] Error loading monthly stats:`, error.message);
            cachedMonthlyData = [];
        }
    }

    // Load Yearly Data
    if (!cachedYearlyData || cachedYearlyData.length === 0) {
        try {
            const yearlyPath = path.join(cwd, YEARLY_STATS_FILE);
            if (fs.existsSync(yearlyPath)) {
                const fileBuffer = fs.readFileSync(yearlyPath);
                const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                const data = XLSX.utils.sheet_to_json<YearlyRow>(workbook.Sheets[sheetName]);
                cachedYearlyData = data;
                console.log(`[Simulation] Successfully loaded ${data.length} rows from yearly stats.`);
            }
        } catch (error: any) {
            console.error(`[Simulation] Error loading yearly stats:`, error.message);
            cachedYearlyData = [];
        }
    }
}

/**
 * Get simulated Real-Time Data (Power) based on current time.
 */
export async function getSimulatedRealTimeData(deviceSn: string) {
    loadExcelData();

    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Solarman data is usually in 5-minute intervals. 
    // We try to find data for the current HH:mm (roughly).

    let pinnedPower = 0;

    if (cachedDetailedData && cachedDetailedData.length > 0) {
        // Iterate to find matching time slot in the latest available day
        // We scan all rows and pick the power for the matching HH:mm
        // Since the file might contain multiple days, the last match is the latest day.

        for (const row of cachedDetailedData) {
            const updatedTime = row["Updated Time"];
            if (updatedTime && typeof updatedTime === 'string') {
                // Format: "2026/02/07 06:40"
                const parts = updatedTime.split(' ');
                if (parts.length >= 2) {
                    const timePart = parts[1]; // "06:40"
                    const [hStr, mStr] = timePart.split(':');
                    const h = parseInt(hStr, 10);
                    const m = parseInt(mStr, 10);

                    // Allow a 5-minute window match
                    if (h === currentHour && Math.abs(m - currentMinute) < 5) {
                        pinnedPower = row["Production Power(W)"] || 0;
                    }
                }
            }
        }
    }

    return {
        deviceSn: deviceSn,
        deviceId: 123456,
        collectionTime: Math.floor(now.getTime() / 1000),
        dataList: [
            { key: "Output_Active_Power", value: pinnedPower.toString(), unit: "W", name: "Output Active Power" }
        ]
    };
}


/**
 * Get simulated Station Data (Daily Yield etc).
 */
export async function getSimulatedStationData() {
    loadExcelData();

    let dailyYield = 0;

    if (cachedDailyData && cachedDailyData.length > 0) {
        // Use the last row for the most recent daily total
        const lastRow = cachedDailyData[cachedDailyData.length - 1];
        const rawValue = lastRow["Production-Today(kWh)"];
        dailyYield = typeof rawValue === 'number' ? rawValue : parseFloat(String(rawValue)) || 0;
    }

    // We can also extract station info from the first row if needed
    const stationName = cachedDailyData && cachedDailyData.length > 0 ? cachedDailyData[0]["Plant Name"] : "Simulated Station";

    // Get current power from real-time simulation
    const realTime = await getSimulatedRealTimeData("mock-sn");
    const currentPower = parseFloat(realTime.dataList[0].value);

    return {
        total: 1,
        list: [
            {
                id: 1,
                name: stationName,
                stationType: "Residential",
                location: "Simulated Location",
                capacity: 10.0,
                generationPower: currentPower,
                dayEnergy: dailyYield,
            }
        ]
    };
}

/**
 * Get production forecast based on SARIMAX model or historical data.
 * Returns: Today's expected total, Tomorrow's forecast, Next 7 days average
 */
export async function getProductionForecast() {
    const cwd = process.cwd();
    const forecastPath = path.join(cwd, "forecast_output.json");

    // Try to read SARIMAX forecast first
    if (fs.existsSync(forecastPath)) {
        try {
            const forecastData = JSON.parse(fs.readFileSync(forecastPath, 'utf-8'));
            console.log("[Forecast] Using SARIMAX forecast from JSON");
            return {
                todayExpected: forecastData.todayExpected || 0,
                tomorrowForecast: forecastData.tomorrowForecast || 0,
                next7DaysAvg: forecastData.next7DaysAvg || 0,
                next7Days: forecastData.next7Days || [],
                modelInfo: forecastData.modelInfo || {},
                generatedAt: forecastData.generatedAt || null
            };
        } catch (error) {
            console.warn("[Forecast] Error reading SARIMAX forecast, falling back to simple average:", error);
        }
    } else {
        console.warn("[Forecast] SARIMAX forecast not found, using simple average. Run 'python forecast_sarimax.py' to generate.");
    }

    // Fallback: Simple averaging from historical data
    loadExcelData();

    let todayExpected = 0;
    let tomorrowForecast = 0;
    let next7DaysAvg = 0;

    // Calculate today's expected total from detailed data
    if (cachedDetailedData && cachedDetailedData.length > 0) {
        const dateMap = new Map<string, number>();

        for (const row of cachedDetailedData) {
            const updatedTime = row["Updated Time"];
            if (updatedTime && typeof updatedTime === 'string') {
                const datePart = updatedTime.split(' ')[0];
                const power = row["Production Power(W)"] || 0;

                if (!dateMap.has(datePart)) {
                    dateMap.set(datePart, 0);
                }
                dateMap.set(datePart, dateMap.get(datePart)! + (power * (5 / 60)));
            }
        }

        const dates = Array.from(dateMap.keys()).sort();
        if (dates.length > 0) {
            const lastDate = dates[dates.length - 1];
            todayExpected = (dateMap.get(lastDate) || 0) / 1000;
        }
    }

    // Calculate tomorrow's forecast from daily statistics
    if (cachedDailyData && cachedDailyData.length > 0) {
        const recentDays = cachedDailyData.slice(-7);
        const sum = recentDays.reduce((acc, row) => acc + (row["Production-Today(kWh)"] || 0), 0);
        const avg = sum / recentDays.length;

        tomorrowForecast = avg;
        next7DaysAvg = avg;
    }

    return {
        todayExpected: Math.round(todayExpected * 100) / 100,
        tomorrowForecast: Math.round(tomorrowForecast * 100) / 100,
        next7DaysAvg: Math.round(next7DaysAvg * 100) / 100,
        next7Days: Array(7).fill(Math.round(next7DaysAvg * 100) / 100),
        modelInfo: { method: "simple_average_fallback" },
        generatedAt: null
    };
}

/**
 * Helper to find a production value in a row by matching part of the key name.
 * This handles potential naming variations or hidden characters in Excel headers.
 */
function findProductionValue(row: any, searchTerms: string[]): number {
    const keys = Object.keys(row);
    for (const term of searchTerms) {
        const foundKey = keys.find(k => k.toLowerCase().includes(term.toLowerCase()));
        if (foundKey) {
            const val = row[foundKey];
            const parsed = typeof val === 'number' ? val : parseFloat(String(val));
            return isNaN(parsed) ? 0 : parsed;
        }
    }
    return 0;
}

/**
 * Get historical data aggregated by week, month, and year.
 */
export async function getHistoricalData() {
    loadExcelData();

    // 1. Weekly Data (from Daily Stats - last 12 weeks)
    const weeklyData: { week: string; production: number }[] = [];
    if (cachedDailyData && cachedDailyData.length > 0) {
        const weekMap = new Map<string, number>();
        cachedDailyData.forEach(row => {
            const dateStr = row["Updated Time"];
            if (typeof dateStr !== 'string') return;
            const normalizedDate = dateStr.replace(/\//g, '-');
            const d = new Date(normalizedDate);
            if (isNaN(d.getTime())) return;

            const weekStart = new Date(d);
            weekStart.setDate(weekStart.getDate() - weekStart.getDay());
            const weekKey = weekStart.toISOString().split('T')[0];

            const prod = findProductionValue(row, ["Production-Today", "today"]);
            weekMap.set(weekKey, (weekMap.get(weekKey) || 0) + prod);
        });

        Array.from(weekMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-12)
            .forEach(([week, production]) => {
                weeklyData.push({ week, production: Math.round(production * 100) / 100 });
            });
    }

    // 2. Monthly Data (from Monthly Stats file - last 12 months)
    const monthlyData: { month: string; production: number }[] = [];
    if (cachedMonthlyData && cachedMonthlyData.length > 0) {
        const monthMap = new Map<string, number>();
        cachedMonthlyData.forEach(row => {
            const dateStr = row["Updated Time"]; // Format: "2020/10"
            if (typeof dateStr !== 'string') return;
            const normalizedMonth = dateStr.replace(/\//g, '-'); // "2020-10"
            const prod = findProductionValue(row, ["Production-This Month", "Month"]);
            monthMap.set(normalizedMonth, prod);
        });

        Array.from(monthMap.entries())
            .sort((a, b) => a[0].localeCompare(b[0]))
            .slice(-12)
            .forEach(([month, production]) => {
                monthlyData.push({ month, production: Math.round(production * 100) / 100 });
            });
    }

    // 3. Yearly Data (from Yearly Stats file - All Years)
    const yearlyData: { year: string; production: number }[] = [];
    if (cachedYearlyData && cachedYearlyData.length > 0) {
        cachedYearlyData.forEach(row => {
            const yearVal = row["Updated Time"]; // Format: 2020 (number or string)
            const yearStr = String(yearVal);
            const prod = findProductionValue(row, ["Production-This Year", "Year"]);
            yearlyData.push({ year: yearStr, production: Math.round(prod * 100) / 100 });
        });
        yearlyData.sort((a, b) => a.year.localeCompare(b.year));
    }

    return {
        weekly: weeklyData,
        monthly: monthlyData,
        yearly: yearlyData
    };
}

/**
 * Get multi-parameter chart data for the dashboard.
 */
export async function getDashboardChartsData() {
    loadExcelData();

    // 1. Power Curve (Last 24h from Detailed Data)
    const powerCurve: { time: string; power: number }[] = [];
    if (cachedDetailedData && cachedDetailedData.length > 0) {
        // Take last 288 entries (roughly 24h if 5min intervals)
        cachedDetailedData.slice(-288).forEach(row => {
            const timeStr = row["Updated Time"]; // "2026/02/07 06:40"
            if (!timeStr) return;
            const timePart = timeStr.split(' ')[1] || timeStr;
            powerCurve.push({
                time: timePart,
                power: row["Production Power(W)"] || 0
            });
        });
    }

    // 2. Daily Production & Revenue (Last 30 days from Daily Stats)
    const dailyStats: { date: string; yield: number; revenue: number }[] = [];
    if (cachedDailyData && cachedDailyData.length > 0) {
        cachedDailyData.slice(-30).forEach(row => {
            const dateStr = row["Updated Time"];
            const yieldVal = findProductionValue(row, ["Production-Today", "today"]);
            const revenueVal = findProductionValue(row, ["Anticipated Yield", "Yield", "CNY"]);

            dailyStats.push({
                date: dateStr,
                yield: yieldVal,
                revenue: revenueVal
            });
        });
    }

    return {
        powerCurve,
        dailyStats
    };
}
