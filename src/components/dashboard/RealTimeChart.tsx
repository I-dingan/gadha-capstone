"use client";

import { useState, useEffect } from "react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Box, Typography } from "@mui/material";

const generateData = () => {
    const points = [];
    const now = new Date();
    for (let i = 0; i < 20; i++) {
        const time = new Date(now.getTime() - (20 - i) * 1000 * 60);
        points.push({
            time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            solar: Math.max(0, 4 + Math.sin(i * 0.5) * 1 + (Math.random() - 0.5) * 0.5),
            load: Math.max(0, 2 + Math.cos(i * 0.3) * 0.5 + (Math.random() - 0.5) * 0.3),
        });
    }
    return points;
};

export function RealTimeChart() {
    const [data, setData] = useState(generateData());

    useEffect(() => {
        const interval = setInterval(() => {
            setData(current => {
                const lastTime = new Date();
                const nextTime = lastTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const nextSolar = Math.max(0, 4 + Math.random());
                const nextLoad = Math.max(0, 2 + Math.random());
                return [...current.slice(1), { time: nextTime, solar: nextSolar, load: nextLoad }];
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ p: 3, borderBottom: "1px solid rgba(0,0,0,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="h6" fontWeight="bold">Power Trend</Typography>
                <Box sx={{ bgcolor: "success.light", color: "success.dark", px: 1, py: 0.5, borderRadius: 4, fontSize: "0.75rem", fontWeight: "bold" }}>
                    Live
                </Box>
            </Box>
            <Box sx={{ flex: 1, p: 2, minHeight: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke="#cbd5e1"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#64748b' }}
                        />
                        <YAxis
                            stroke="#cbd5e1"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: '#64748b' }}
                        />
                        <Tooltip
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
                        <Area
                            type="monotone"
                            dataKey="solar"
                            stroke="#10b981"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorSolar)"
                            name="Solar PV"
                        />
                        <Area
                            type="monotone"
                            dataKey="load"
                            stroke="#f97316"
                            strokeWidth={2}
                            fillOpacity={1}
                            fill="url(#colorLoad)"
                            name="Load"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </Box>
        </Box>
    );
}
