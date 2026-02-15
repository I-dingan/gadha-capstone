"use client";

import { useEffect, useState, useMemo } from "react";
import { getHistoricalData } from "@/actions/solar-data";
import {
    Box,
    Typography,
    Button,
    Card,
    Tabs,
    Tab,
    Skeleton,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    useTheme,
    alpha
} from "@mui/material";
import {
    Download as DownloadIcon,
    TrendingUp as TrendingUpIcon,
    CurrencyRupee as RevenueIcon,
    Forest as CarbonIcon,
    Bolt as ProductionIcon
} from "@mui/icons-material";
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
    ComposedChart
} from "recharts";

export default function HistoryPage() {
    const theme = useTheme();
    const [loading, setLoading] = useState(true);
    const [historicalData, setHistoricalData] = useState<any>(null);
    const [selectedTab, setSelectedTab] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const data = await getHistoricalData();
                setHistoricalData(data);
            } catch (error) {
                console.error("Failed to fetch historical data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleTabChange = (_: any, newValue: number) => {
        setSelectedTab(newValue);
    };

    const currentData = useMemo(() => {
        if (!historicalData) return [];
        switch (selectedTab) {
            case 0: return historicalData.daily;
            case 1: return historicalData.monthly;
            case 2: return historicalData.yearly;
            default: return [];
        }
    }, [historicalData, selectedTab]);

    const stats = useMemo(() => {
        const totalProduction = currentData.reduce((sum: number, item: any) => sum + item.production, 0);
        const totalRevenue = currentData.reduce((sum: number, item: any) => sum + item.revenue, 0);
        const totalCO2 = currentData.reduce((sum: number, item: any) => sum + item.co2, 0);
        return { totalProduction, totalRevenue, totalCO2 };
    }, [currentData]);

    const exportToCSV = () => {
        if (!currentData.length) return;
        const headers = ["Date", "Production (kWh)", "Revenue (₹)", "CO2 Offset (kg)"];
        const rows = currentData.map((item: any) => [
            item.date,
            item.production.toFixed(2),
            item.revenue.toFixed(2),
            item.co2.toFixed(2)
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map((r: any[]) => r.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `solar_history_${["daily", "monthly", "yearly"][selectedTab]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const KPICard = ({ title, value, unit, icon, color }: any) => (
        <Card sx={{
            p: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            background: `rgba(255, 255, 255, 0.7)`,
            backdropFilter: "blur(10px)",
            borderRadius: 4,
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            border: '1px solid rgba(255,255,255,0.3)'
        }}>
            <Box sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: `${color}15`,
                color: color,
                display: 'flex'
            }}>
                {icon}
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" fontWeight="500">
                    {title}
                </Typography>
                <Typography variant="h5" fontWeight="bold">
                    {loading ? <Skeleton width={80} /> : `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unit}`}
                </Typography>
            </Box>
        </Card>
    );

    return (
        <Box sx={{ maxWidth: 1400, mx: "auto" }}>
            {/* Header */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold">Historical Analysis</Typography>
                    <Typography variant="body1" color="text.secondary">Detailed performance monitoring and statistics</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={exportToCSV}
                    disabled={loading || !currentData.length}
                    sx={{ borderRadius: 3, px: 3, py: 1.2, textTransform: "none", fontWeight: "bold" }}
                >
                    Export Statistics
                </Button>
            </Box>

            {/* KPI Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, md: 4 }}>
                    <KPICard title="Total Production" value={stats.totalProduction} unit="kWh" icon={<ProductionIcon />} color="#fbbf24" />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <KPICard title="Estimated Revenue" value={stats.totalRevenue} unit="₹" icon={<RevenueIcon />} color="#10b981" />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <KPICard title="Carbon Offset" value={stats.totalCO2} unit="kg" icon={<CarbonIcon />} color="#3b82f6" />
                </Grid>
            </Grid>

            {/* Chart Area */}
            <Card sx={{ mb: 4, borderRadius: 4, overflow: "hidden", border: "1px solid rgba(0,0,0,0.05)" }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 2, bgcolor: "rgba(0,0,0,0.01)" }}>
                    <Tabs value={selectedTab} onChange={handleTabChange}>
                        <Tab label="Daily" sx={{ fontWeight: "bold", textTransform: "none" }} />
                        <Tab label="Monthly" sx={{ fontWeight: "bold", textTransform: "none" }} />
                        <Tab label="Yearly" sx={{ fontWeight: "bold", textTransform: "none" }} />
                    </Tabs>
                </Box>

                <Box sx={{ p: 4 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
                        <Typography variant="h6" fontWeight="bold">
                            Production vs Revenue Trend
                        </Typography>
                    </Box>

                    {loading ? (
                        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2 }} />
                    ) : (
                        <Box sx={{ height: 450 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={currentData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                    <XAxis
                                        dataKey="date"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12 }}
                                        dy={10}
                                    />
                                    <YAxis yAxisId="left" axisLine={false} tickLine={false} label={{ value: 'Energy (kWh)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} />
                                    <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} label={{ value: 'Revenue (₹)', angle: 90, position: 'insideRight', style: { fontSize: 12 } }} />
                                    <Tooltip
                                        contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
                                        cursor={{ fill: "rgba(0,0,0,0.02)" }}
                                    />
                                    <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                                    <Bar
                                        yAxisId="left"
                                        dataKey="production"
                                        name="Production"
                                        fill={theme.palette.primary.main}
                                        radius={[4, 4, 0, 0]}
                                        barSize={40}
                                    />
                                    <Line
                                        yAxisId="right"
                                        type="monotone"
                                        dataKey="revenue"
                                        name="Revenue"
                                        stroke="#10b981"
                                        strokeWidth={3}
                                        dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
                                        activeDot={{ r: 6 }}
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </Box>
                    )}
                </Box>
            </Card>

            {/* Data Table */}
            <Card sx={{ borderRadius: 4, overflow: "hidden", border: "1px solid rgba(0,0,0,0.05)" }}>
                <Box sx={{ p: 3, borderBottom: "1px solid rgba(0,0,0,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="h6" fontWeight="bold">Detailed Log</Typography>
                </Box>
                <TableContainer>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ bgcolor: "rgba(0,0,0,0.01)" }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>Production (kWh)</TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>Revenue (₹)</TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>CO2 Saved (kg)</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                [...currentData].reverse().map((row: any) => (
                                    <TableRow key={row.date} hover>
                                        <TableCell>{row.date}</TableCell>
                                        <TableCell align="right">{row.production.toFixed(2)}</TableCell>
                                        <TableCell align="right">₹{row.revenue.toFixed(2)}</TableCell>
                                        <TableCell align="right">{row.co2.toFixed(2)} kg</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Box>
    );
}
