"use client";

import { Box, Typography, Grid, Card, CardContent, Divider, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";
import { SmartAnalysis } from "@/components/SmartAnalysis";
import {
    WbTwilight as SunsetIcon,
    WbSunny as SunriseIcon,
    WaterDrop as HumidityIcon,
    Air as WindIcon,
    Thermostat as TempIcon,
    Opacity as RainIcon,
    CalendarMonth as CalendarIcon
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import { getWeatherData } from "@/actions/solar-data";

export default function AnalysisPage() {
    const [weather, setWeather] = useState<any>(null);

    useEffect(() => {
        getWeatherData().then(setWeather);
    }, []);

    const getWeatherIcon = (code: number) => {
        if (code <= 3) return "☀️";
        if (code <= 48) return "☁️";
        if (code <= 67) return "🌧️";
        if (code <= 77) return "🌨️";
        return "⛈️";
    };

    return (
        <Box>
            <Box mb={4}>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    System Analysis
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    AI-driven insights and comprehensive environmental monitoring for Kadampattukonam.
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* 1. Smart Analysis (Full Width) */}
                <Grid size={{ xs: 12 }}>
                    <SmartAnalysis />
                </Grid>

                {/* 2. Detailed Weather Metrics */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                                <TempIcon color="primary" sx={{ mr: 1 }} />
                                <Typography variant="h6" fontWeight="bold">Current Conditions</Typography>
                            </Box>
                            <Divider sx={{ mb: 3 }} />

                            {weather ? (
                                <Grid container spacing={2}>
                                    <Grid size={{ xs: 6, sm: 3 }}>
                                        <Box p={2} bgcolor="rgba(33, 150, 243, 0.05)" borderRadius={2} textAlign="center">
                                            <TempIcon color="action" />
                                            <Typography variant="h5" fontWeight="bold" mt={1}>{weather.temperature}°C</Typography>
                                            <Typography variant="caption" color="text.secondary">Temperature</Typography>
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 6, sm: 3 }}>
                                        <Box p={2} bgcolor="rgba(33, 150, 243, 0.05)" borderRadius={2} textAlign="center">
                                            <HumidityIcon color="info" />
                                            <Typography variant="h5" fontWeight="bold" mt={1}>{weather.humidity}%</Typography>
                                            <Typography variant="caption" color="text.secondary">Humidity</Typography>
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 6, sm: 3 }}>
                                        <Box p={2} bgcolor="rgba(33, 150, 243, 0.05)" borderRadius={2} textAlign="center">
                                            <WindIcon color="success" />
                                            <Typography variant="h5" fontWeight="bold" mt={1}>{weather.windSpeed}</Typography>
                                            <Typography variant="caption" color="text.secondary">Wind (km/h)</Typography>
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 6, sm: 3 }}>
                                        <Box p={2} bgcolor="rgba(33, 150, 243, 0.05)" borderRadius={2} textAlign="center">
                                            <RainIcon color="primary" />
                                            <Typography variant="h5" fontWeight="bold" mt={1}>{weather.rain}mm</Typography>
                                            <Typography variant="caption" color="text.secondary">Rainfall</Typography>
                                        </Box>
                                    </Grid>
                                </Grid>
                            ) : (
                                <Typography color="text.secondary">Loading metrics...</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* 3. Sun Schedule */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                Sun Schedule
                            </Typography>
                            <Divider sx={{ mb: 3 }} />

                            {weather ? (
                                <Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                                        <Box display="flex" alignItems="center">
                                            <SunriseIcon color="warning" sx={{ mr: 2, fontSize: 32 }} />
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">Sunrise</Typography>
                                                <Typography variant="h6">
                                                    {new Date(weather.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>

                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Box display="flex" alignItems="center">
                                            <SunsetIcon color="primary" sx={{ mr: 2, fontSize: 32 }} />
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">Sunset</Typography>
                                                <Typography variant="h6">
                                                    {new Date(weather.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            ) : (
                                <Typography color="text.secondary">Loading schedule...</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                {/* 4. 7-Day Forecast */}
                <Grid size={{ xs: 12 }}>
                    <Card>
                        <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                                <CalendarIcon color="action" sx={{ mr: 1 }} />
                                <Typography variant="h6" fontWeight="bold">7-Day Solar Forecast</Typography>
                            </Box>

                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Condition</TableCell>
                                            <TableCell align="right">Max Temp</TableCell>
                                            <TableCell align="right">Min Temp</TableCell>
                                            <TableCell align="right">Rain (mm)</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {weather?.dailyForecast ? (
                                            weather.dailyForecast.map((day: any, i: number) => (
                                                <TableRow key={i} hover>
                                                    <TableCell component="th" scope="row">
                                                        {new Date(day.date).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            <Typography fontSize={20}>{getWeatherIcon(day.code)}</Typography>
                                                            <Typography variant="body2">{day.code <= 3 ? "Clear/Sunny" : day.code <= 48 ? "Cloudy" : "Rainy"}</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell align="right">{day.maxTemp}°C</TableCell>
                                                    <TableCell align="right" sx={{ color: 'text.secondary' }}>{day.minTemp}°C</TableCell>
                                                    <TableCell align="right">
                                                        {day.rain > 0 ? (
                                                            <Chip label={`${day.rain}mm`} size="small" color="primary" variant="outlined" />
                                                        ) : (
                                                            <Typography variant="body2" color="text.secondary">-</Typography>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center">Loading forecast...</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
