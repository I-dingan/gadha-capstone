"use client";

import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { Box, Typography, ButtonGroup, Button } from "@mui/material";

const data = [
    { name: "Jan", production: 4000, consumption: 2400 },
    { name: "Feb", production: 3000, consumption: 1398 },
    { name: "Mar", production: 2000, consumption: 9800 },
    { name: "Apr", production: 2780, consumption: 3908 },
    { name: "May", production: 1890, consumption: 4800 },
    { name: "Jun", production: 2390, consumption: 3800 },
    { name: "Jul", production: 3490, consumption: 4300 },
];

export function EnergyChart() {
    const [period, setPeriod] = useState<"day" | "month" | "year">("year");

    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ p: 3, borderBottom: "1px solid rgba(0,0,0,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h6" fontWeight="bold">Energy Statistics</Typography>
                <ButtonGroup size="small" variant="outlined" sx={{ bgcolor: "background.paper", borderRadius: 2 }}>
                    {(["day", "month", "year"] as const).map((p) => (
                        <Button
                            key={p}
                            onClick={() => setPeriod(p)}
                            variant={period === p ? "contained" : "outlined"}
                            sx={{
                                textTransform: "capitalize",
                                border: "none",
                                "&:hover": { border: "none" }
                            }}
                        >
                            {p}
                        </Button>
                    ))}
                </ButtonGroup>
            </Box>
            <Box sx={{ flex: 1, p: 2, minHeight: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="#cbd5e1"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#64748b' }}
                        />
                        <YAxis
                            stroke="#cbd5e1"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#64748b' }}
                            tickFormatter={(value) => `${value}`}
                        />
                        <Tooltip
                            cursor={{ fill: "rgba(0,0,0,0.04)" }}
                            contentStyle={{
                                backgroundColor: "rgba(255, 255, 255, 0.8)",
                                backdropFilter: "blur(8px)",
                                borderColor: "#e2e8f0",
                                color: "#0f172a",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                                borderRadius: "8px",
                                fontSize: "12px"
                            }}
                        />
                        <Legend wrapperStyle={{ paddingTop: "20px" }} />
                        <Bar dataKey="production" name="Production" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        <Bar dataKey="consumption" name="Consumption" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </Box>
        </Box>
    );
}
