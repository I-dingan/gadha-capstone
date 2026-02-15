import axios from "axios";
import crypto from "crypto";

// =============================
// Types
// =============================
interface TokenResponse {
    success: boolean;
    access_token: string;
    expires_in: number | string;
    code?: string;
    msg?: string;
}

interface StationListResponse {
    success: boolean;
    total: number;
    stationList: Array<any>;
    code?: string;
    msg?: string;
    requestId?: string;
}

interface RealTimeDataResponse {
    success: boolean;
    deviceSn: string;
    deviceId: number;
    collectionTime: number;
    dataList: Array<{
        key: string;
        value: string;
        unit: string;
        name: string;
    }>;
    code?: string;
    msg?: string;
    requestId?: string;
}

// =============================
// Config
// =============================
const API_BASE =
    process.env.SOLARMAN_API_URL?.trim() ||
    "https://globalapi.solarmanpv.com";

const APP_ID = process.env.SOLARMAN_APP_ID?.trim() || "";
const APP_SECRET = process.env.SOLARMAN_APP_SECRET?.trim() || "";
const USERNAME = process.env.SOLARMAN_USERNAME?.trim() || "";
const PASSWORD = process.env.SOLARMAN_PASSWORD?.trim() || "";

let cachedToken: string | null = null;
let tokenExpiry: number | null = null;

// =============================
// Helpers
// =============================
function sha256(text: string) {
    return crypto.createHash("sha256").update(text).digest("hex");
}

function checkConfig() {
    if (!APP_ID || !APP_SECRET || !USERNAME || !PASSWORD) {
        throw new Error("Missing Solarman environment variables");
    }
}

// =============================
// TOKEN
// =============================
export async function getAccessToken(): Promise<string> {
    checkConfig();

    const now = Date.now();
    if (cachedToken && tokenExpiry && now < tokenExpiry) {
        return cachedToken;
    }

    const res = await axios.post<TokenResponse>(
        `${API_BASE}/account/v1.0/token?appId=${APP_ID}&language=en`,
        {
            appSecret: APP_SECRET,
            email: USERNAME,
            password: sha256(PASSWORD)
        },
        {
            headers: { "Content-Type": "application/json" },
            timeout: 15000
        }
    );

    if (!res.data.success || !res.data.access_token) {
        console.error("Solarman token error:", res.data);
        throw new Error("Failed to authenticate with Solarman API");
    }

    cachedToken = res.data.access_token;
    const expiresSec = Number(res.data.expires_in || 7200);
    tokenExpiry = now + expiresSec * 1000 - 60000;

    return cachedToken;
}

// =============================
// STATION LIST
// =============================
export async function getStationList() {
    const token = await getAccessToken();

    const res = await axios.post<StationListResponse>(
        `${API_BASE}/station/v1.0/list`,
        { page: 1, size: 10 },
        {
            headers: {
                Authorization: `bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    // console.log("[Solarman API] Station list response:", JSON.stringify(res.data));

    if (!res.data.success) {
        console.error("[Solarman API] Station list fetch failed:", res.data);
        throw new Error("Station list fetch failed");
    }

    return res.data;
}

// =============================
// DEVICE LIST
// =============================
export async function getDeviceList(stationId: number) {
    const token = await getAccessToken();

    const res = await axios.post(
        `${API_BASE}/device/v1.0/list`,
        { stationId },
        {
            headers: {
                Authorization: `bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    if (!res.data.success) throw new Error("Device list failed");

    return res.data;
}

// =============================
// REALTIME DEVICE
// =============================
export async function getRealTimeData(deviceSn: string) {
    const token = await getAccessToken();

    const res = await axios.post<RealTimeDataResponse>(
        `${API_BASE}/device/v1.0/currentData`,
        { deviceSn, type: 1 },
        {
            headers: {
                Authorization: `bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    // console.log(`[Solarman API] Realtime response for ${deviceSn}:`, JSON.stringify(res.data));

    if (!res.data.success) {
        console.error(`[Solarman API] Realtime fetch failed for SN ${deviceSn}:`, res.data);
        throw new Error("Realtime fetch failed");
    }

    // Returns the root object as it contains dataList, deviceSn, etc.
    return res.data;
}

// =============================
// HISTORY / STATISTICS
// =============================
/**
 * Fetches historical data for a station.
 * timeType: 1-frame, 2-day, 3-month, 4-year, 5-total
 */
export async function getStationHistory(
    stationId: number,
    startTime: string,
    endTime: string,
    timeType: number = 1
) {
    const token = await getAccessToken();

    const res = await axios.post(
        `${API_BASE}/station/v1.0/history`,
        {
            stationId,
            startTime,
            endTime,
            timeType
        },
        {
            headers: {
                Authorization: `bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    // console.log(`[Solarman API] History response (type ${timeType}) from ${startTime} to ${endTime}:`, JSON.stringify(res.data));

    if (!res.data.success) {
        console.error(`[Solarman API] History fetch failed:`, res.data);
        throw new Error(`History fetch failed (type ${timeType})`);
    }

    return res.data;
}
