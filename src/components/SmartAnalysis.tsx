"use client";

import { useEffect, useState } from "react";
import { analyzeInverterPerformance } from "@/actions/solar-data";
import {
    Card,
    CardContent,
    Typography,
    Box,
    CircularProgress,
    Divider,
    Chip,
    Alert
} from "@mui/material";
import {
    AutoAwesome as AiIcon,
    WbSunny as SunIcon,
    Cloud as CloudIcon,
    Opacity as RainIcon,
    Thermostat as TempIcon
} from "@mui/icons-material";

export function SmartAnalysis() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function load() {
            try {
                const result = await analyzeInverterPerformance();
                setData(result);
            } catch (e) {
                console.error("Analysis failed", e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    if (loading) {
        return (
            <Card sx={{ height: "100%", minHeight: 400, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <Box sx={{ textAlign: "center" }}>
                    <CircularProgress size={40} sx={{ mb: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                        Consulting Gemini AI & Weather Data...
                    </Typography>
                </Box>
            </Card>
        );
    }

    if (!data || data.error) {
        return (
            <Card sx={{ height: "100%", minHeight: 400 }}>
                <CardContent>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                        <AiIcon color="primary" sx={{ mr: 1 }} />
                        <Typography variant="h6" fontWeight="bold">Smart Analysis</Typography>
                    </Box>
                    <Alert severity="error">
                        {data?.error || "Failed to load analysis."}
                    </Alert>
                </CardContent>
            </Card>
        );
    }

    const { weather, analysis, efficiency } = data;

    return (
        <Card sx={{ height: "100%", minHeight: 400, display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ flexGrow: 1 }}>
                {/* Header */}
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                        <AiIcon sx={{ color: "#8e24aa", mr: 1 }} />
                        <Typography variant="h6" fontWeight="bold">
                            AI Performance Insight
                        </Typography>
                    </Box>
                    <Chip
                        label={`${efficiency.toFixed(1)}% Eff.`}
                        color={efficiency > 10 ? "success" : "warning"}
                        size="small"
                        variant="outlined"
                    />
                </Box>

                {/* AI Analysis */}
                <Box sx={{ mb: 3, p: 2, bgcolor: "rgba(142, 36, 170, 0.05)", borderRadius: 2, border: "1px solid rgba(142, 36, 170, 0.1)" }}>
                    <Typography variant="body1" sx={{ fontStyle: "italic", color: "text.primary" }}>
                        "{analysis}"
                    </Typography>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            — Gemini 2.0 Flash
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Live Weather */}
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Live Weather (Kadampattukonam)
                </Typography>

                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
                    <Box sx={{ textAlign: "center" }}>
                        <TempIcon color="action" />
                        <Typography variant="h6" fontWeight="bold">{weather.temperature}°C</Typography>
                        <Typography variant="caption" color="text.secondary">Temp</Typography>
                    </Box>

                    <Box sx={{ textAlign: "center" }}>
                        <CloudIcon color="info" />
                        <Typography variant="h6" fontWeight="bold">{weather.cloudCover}%</Typography>
                        <Typography variant="caption" color="text.secondary">Clouds</Typography>
                    </Box>

                    <Box sx={{ textAlign: "center" }}>
                        <RainIcon color="primary" />
                        <Typography variant="h6" fontWeight="bold">{weather.rain}mm</Typography>
                        <Typography variant="caption" color="text.secondary">Rain</Typography>
                    </Box>

                    <Box sx={{ textAlign: "center" }}>
                        <SunIcon color={weather.isDay ? "warning" : "disabled"} />
                        <Typography variant="h6" fontWeight="bold">{weather.isDay ? "Day" : "Night"}</Typography>
                        <Typography variant="caption" color="text.secondary">Time</Typography>
                    </Box>
                </Box>

            </CardContent>
        </Card>
    );
}
