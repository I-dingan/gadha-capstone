"use client";

import { useEffect, useState } from "react";
import { getDashboardData, getForecastData, getDashboardCharts } from "@/actions/solar-data";
import { PowerFlow } from "@/components/dashboard/PowerFlow";
import { SmartAnalysis } from "@/components/SmartAnalysis";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend
} from "recharts";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  LinearProgress,
  Skeleton,
  Alert,
  Chip
} from "@mui/material";
import {
  WbSunny as SunIcon,
  Bolt as ZapIcon,
  BatteryChargingFull as BatteryIcon,
  Power as GridIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon
} from "@mui/icons-material";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [solarData, setSolarData] = useState<any>(null);
  const [forecastData, setForecastData] = useState<any>(null);
  const [chartData, setChartData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashboardResult, forecastResult, chartResult] = await Promise.all([
        getDashboardData(),
        getForecastData(),
        getDashboardCharts()
      ]);

      if (dashboardResult.error) {
        setError(dashboardResult.error);
      } else {
        setSolarData(dashboardResult.data);
      }

      setForecastData(forecastResult);
      setChartData(chartResult);
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Helper to format power (assuming API returns Watts, converting to kW if needed, or if it returns kW)
  // Standard Solarman API usually returns kW for generationPower.
  const formatPower = (val: any) => {
    const num = typeof val === 'number' ? val : parseFloat(String(val));
    return !isNaN(num) ? num.toFixed(2) : "0.00";
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <Typography variant="h5" fontWeight="bold">Dashboard</Typography>
          <Typography variant="body2" color="text.secondary">
            {solarData ? `Station: ${solarData.name}` : "Overview"}
          </Typography>
        </div>
        <IconButton onClick={fetchData} disabled={loading} sx={{ bgcolor: "background.paper" }}>
          <RefreshIcon className={loading ? "animate-spin" : ""} />
        </IconButton>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
          <Typography variant="caption" display="block">Using mock data for demonstration.</Typography>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Metric Cards Row */}
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Current Power</Typography>
                <IconButton size="small" sx={{ bgcolor: "secondary.light", color: "secondary.main" }}>
                  <SunIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="h4" fontWeight="bold">
                {loading ? <Skeleton width={100} /> : formatPower(solarData?.currentPower)} <Typography component="span" variant="body1" color="text.secondary">kW</Typography>
              </Typography>
              {!loading && (
                <Box sx={{ mt: 1, display: "flex", alignItems: "center", gap: 1 }}>
                  <Box component="span" sx={{ bgcolor: "secondary.light", color: "secondary.dark", px: 0.5, borderRadius: 1, fontSize: "0.75rem", fontWeight: "bold" }}>
                    Live
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Daily Yield</Typography>
                <IconButton size="small" sx={{ bgcolor: "primary.light", color: "primary.main" }}>
                  <ZapIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="h4" fontWeight="bold">
                {loading ? <Skeleton width={100} /> : formatPower(solarData?.dailyYield)} <Typography component="span" variant="body1" color="text.secondary">kWh</Typography>
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                Target: 30 kWh
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Grid Status</Typography>
                <IconButton size="small" sx={{ bgcolor: "info.light", color: "info.main" }}>
                  <GridIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="h5" fontWeight="bold" color="success.main" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box component="span" sx={{ width: 10, height: 10, bgcolor: "success.main", borderRadius: "50%", display: "inline-block" }} />
                {loading ? <Skeleton width={80} /> : (solarData?.gridStatus || "Connected")}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
                Stable Voltage (230V)
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Battery SOC</Typography>
                <IconButton size="small" sx={{ bgcolor: "warning.light", color: "warning.main" }}>
                  <BatteryIcon fontSize="small" />
                </IconButton>
              </Box>
              <Typography variant="h4" fontWeight="bold">
                {loading ? <Skeleton width={60} /> : (solarData?.batterySoc || 85)} <Typography component="span" variant="body1" color="text.secondary">%</Typography>
              </Typography>
              <LinearProgress variant="determinate" value={solarData?.batterySoc || 85} color="warning" sx={{ mt: 2, borderRadius: 5, height: 8 }} />
            </CardContent>
          </Card>
        </Grid>

        {/* Charts Row */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: 400 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Production & Revenue Trend (30 Days)</Typography>
              <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                {loading ? <Skeleton variant="rectangular" height="100%" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData?.dailyStats || []}>
                      <defs>
                        <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2e7d32" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#2e7d32" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(str) => {
                          const parts = str.split('/');
                          return parts.length > 2 ? `${parts[1]}/${parts[2]}` : (parts[1] || str);
                        }}
                        fontSize={10}
                        tick={{ fill: '#666' }}
                      />
                      <YAxis yAxisId="left" fontSize={10} tick={{ fill: '#666' }} />
                      <YAxis yAxisId="right" orientation="right" fontSize={10} tick={{ fill: '#666' }} />
                      <Tooltip
                        contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Legend verticalAlign="top" height={36} />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="yield"
                        name="Yield (kWh)"
                        stroke="#2e7d32"
                        fillOpacity={1}
                        fill="url(#colorYield)"
                      />
                      <Area
                        yAxisId="right"
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue (₹)"
                        stroke="#0288d1"
                        fill="transparent"
                        strokeDasharray="5 5"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6, lg: 4 }}>
          <Card sx={{ height: 400 }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">Production Forecast</Typography>
                <IconButton size="small" sx={{ bgcolor: "success.light", color: "success.main" }}>
                  <TrendingUpIcon fontSize="small" />
                </IconButton>
              </Box>

              {loading ? (
                <>
                  <Skeleton width="60%" height={40} />
                  <Skeleton width="80%" sx={{ mt: 1 }} />
                  <Skeleton width="40%" sx={{ mt: 1 }} />
                </>
              ) : (
                <>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" color="text.secondary">Today's Expected</Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {formatPower(forecastData?.todayExpected)} <Typography component="span" variant="body1" color="text.secondary">kWh</Typography>
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="caption" color="text.secondary">Tomorrow's Forecast</Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {formatPower(forecastData?.tomorrowForecast)} <Typography component="span" variant="body1" color="text.secondary">kWh</Typography>
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary">7-Day Average</Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {formatPower(forecastData?.next7DaysAvg)} kWh
                    </Typography>
                  </Box>

                  {forecastData?.modelInfo && (
                    <Chip
                      label={forecastData.modelInfo.method === "simple_average_fallback" ? "Simple Average" : "SARIMAX Model"}
                      size="small"
                      color={forecastData.modelInfo.method === "simple_average_fallback" ? "default" : "success"}
                      sx={{ mt: 1 }}
                    />
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Power Curve Row */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ height: 350 }}>
            <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Detailed Power Curve (24h)</Typography>
              <Box sx={{ flexGrow: 1, minHeight: 0 }}>
                {loading ? <Skeleton variant="rectangular" height="100%" /> : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData?.powerCurve || []}>
                      <defs>
                        <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ed6c02" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="#ed6c02" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                      <XAxis
                        dataKey="time"
                        fontSize={10}
                        interval={23}
                        tick={{ fill: '#666' }}
                      />
                      <YAxis fontSize={10} tick={{ fill: '#666' }} />
                      <Tooltip
                        contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="power"
                        name="Power (kW)"
                        stroke="#ed6c02"
                        fillOpacity={1}
                        fill="url(#colorPower)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Energy Flow Row */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ height: 500, display: "flex", flexDirection: "column" }}>
            <Box sx={{ p: 3, borderBottom: "1px solid rgba(0,0,0,0.05)", display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" fontWeight="bold">Energy Flow Overview</Typography>
                <Typography variant="caption" color="text.secondary">Live system distribution</Typography>
              </Box>
              <Chip icon={<SunIcon />} label="System Active" color="success" variant="outlined" size="small" />
            </Box>
            <Box sx={{ flexGrow: 1, position: "relative", p: 2 }}>
              <PowerFlow data={solarData?.flow} />
            </Box>
          </Card>
        </Grid>

        {/* Smart Analysis (Replaces Inverter Info in the side slot) */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <SmartAnalysis />
        </Grid>

        {/* Detailed Inverter Info (Moved to bottom, full width) */}
        <Grid size={{ xs: 12 }}>
          <Card sx={{ height: 500 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Real-time Diagnostics</Typography>

              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" color="text.secondary">PV String Status</Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid size={{ xs: 6 }}>
                    <Box sx={{ p: 1.5, bgcolor: "rgba(0,0,0,0.02)", borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary">PV1</Typography>
                      <Typography variant="body1" fontWeight="bold">{solarData?.pv1Voltage}V</Typography>
                      <Typography variant="caption">{solarData?.pv1Current}A</Typography>
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <Box sx={{ p: 1.5, bgcolor: "rgba(0,0,0,0.02)", borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary">PV2</Typography>
                      <Typography variant="body1" fontWeight="bold">{solarData?.pv2Voltage}V</Typography>
                      <Typography variant="caption">{solarData?.pv2Current}A</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>

              <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle2" color="text.secondary">Inverter Internals</Typography>
                <Box sx={{ mt: 1, p: 2, bgcolor: "rgba(237, 108, 2, 0.05)", borderRadius: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="body2">Temperature</Typography>
                  <Typography variant="h6" fontWeight="bold" color="warning.main">{solarData?.inverterTemp}°C</Typography>
                </Box>
              </Box>

              <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle2" color="text.secondary">Device Info</Typography>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="caption" display="block">Serial Number:</Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace", bgcolor: "rgba(0,0,0,0.05)", p: 0.5, borderRadius: 1 }}>{solarData?.deviceSn}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
