"use client";

import { useEffect, useState } from "react";
import { Box, Typography, keyframes } from "@mui/material";
import {
    WbSunny as SunIcon,
    Home as HomeIcon,
    BatteryChargingFull as BatteryIcon,
    Power as GridIcon,
    Bolt as InverterIcon
} from "@mui/icons-material";

// Keyframes for flow animation
const flowAnimation = keyframes`
  from { stroke-dashoffset: 24; }
  to { stroke-dashoffset: 0; }
`;

interface PowerFlowProps {
    data?: {
        pvPower: number;
        loadPower: number;
        gridPower: number;
        batteryPower: number;
        batterySoC: number;
    };
}

export function PowerFlow({ data: liveData }: PowerFlowProps) {
    const defaultData = {
        pvPower: 0,
        loadPower: 0,
        gridPower: 0,
        batteryPower: 0,
        batterySoC: 0,
    };

    const data = liveData || defaultData;

    const isPVProducing = data.pvPower > 0.1;
    const isBatteryCharging = data.batteryPower > 0.01;
    const isBatteryDischarging = data.batteryPower < -0.01;
    const isGridExporting = data.gridPower > 0.1;
    const isGridImporting = data.gridPower < -0.1;
    const isLoadActive = data.loadPower > 0.1;

    // Custom styled Node component
    const Node = ({ icon, value, label, color, top, left, right, bottom }: any) => (
        <Box sx={{
            position: "absolute",
            top, left, right, bottom,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: "translate(-50%, -50%)"
        }}>
            <Box sx={{
                position: "relative",
                width: 64, height: 64,
                borderRadius: "50%",
                bgcolor: "background.paper",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 0 20px -5px ${color}40`, // Soft glow
                border: `2px solid ${color}20`
            }}>
                {icon}
            </Box>
            <Box sx={{
                mt: 1,
                bgcolor: "rgba(255,255,255,0.8)",
                backdropFilter: "blur(4px)",
                px: 1.5, py: 0.5,
                borderRadius: 4,
                border: "1px solid rgba(0,0,0,0.05)",
                textAlign: "center"
            }}>
                <Typography variant="subtitle2" fontWeight="bold">{value}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1 }}>{label}</Typography>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ position: "relative", width: "100%", height: "100%", minHeight: 400 }}>
            {/* Nodes */}
            <Node icon={<SunIcon sx={{ color: "#10b981", fontSize: 32 }} />} value={`${data.pvPower.toFixed(2)} kW`} label="Solar" color="#10b981" top="15%" left="50%" />
            <Node icon={<BatteryIcon sx={{ color: "#f59e0b", fontSize: 32 }} />} value={`${Math.abs(data.batteryPower).toFixed(2)} kW`} label={`${data.batterySoC}% SOC`} color="#f59e0b" top="50%" left="10%" />
            <Node icon={<GridIcon sx={{ color: "#3b82f6", fontSize: 32 }} />} value={`${Math.abs(data.gridPower).toFixed(2)} kW`} label={isGridExporting ? "Export" : "Import"} color="#3b82f6" top="50%" left="90%" />
            <Node icon={<HomeIcon sx={{ color: "#f97316", fontSize: 32 }} />} value={`${data.loadPower.toFixed(2)} kW`} label="Load" color="#f97316" top="85%" left="50%" />

            {/* Inverter (Center) */}
            <Box sx={{
                position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
                zIndex: 20
            }}>
                <Box sx={{
                    width: 80, height: 80,
                    bgcolor: "background.paper",
                    borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: 4, border: "4px solid white"
                }}>
                    <InverterIcon sx={{ fontSize: 40, color: "text.primary" }} />
                </Box>
            </Box>

            {/* SVG Connecting Lines using inline styles for animation */}
            <Box component="svg" sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0, overflow: "visible" }}>
                {/* PV to Inverter */}
                <path d="M 50% 22% L 50% 42%" stroke="#e2e8f0" strokeWidth="2" fill="none" />
                <path d="M 50% 22% L 50% 42%"
                    stroke={isPVProducing ? "#10b981" : "transparent"}
                    strokeWidth="3" fill="none" strokeDasharray="8 4"
                    style={{ animation: `${flowAnimation} 1s linear infinite` }}
                />

                {/* Inverter to Battery */}
                <path d="M 42% 50% L 18% 50%" stroke="#e2e8f0" strokeWidth="2" fill="none" />
                <path d="M 42% 50% L 18% 50%"
                    stroke={isBatteryCharging || isBatteryDischarging ? "#f59e0b" : "transparent"}
                    strokeWidth="3" fill="none" strokeDasharray="8 4"
                    style={{
                        animation: `${flowAnimation} 1s linear infinite`,
                        animationDirection: isBatteryDischarging ? "normal" : "reverse"
                    }}
                />

                {/* Inverter to Grid */}
                <path d="M 58% 50% L 82% 50%" stroke="#e2e8f0" strokeWidth="2" fill="none" />
                <path d="M 58% 50% L 82% 50%"
                    stroke={isGridExporting || isGridImporting ? "#3b82f6" : "transparent"}
                    strokeWidth="3" fill="none" strokeDasharray="8 4"
                    style={{
                        animation: `${flowAnimation} 1s linear infinite`,
                        animationDirection: isGridImporting ? "reverse" : "normal"
                    }}
                />

                {/* Inverter to Load */}
                <path d="M 50% 58% L 50% 78%" stroke="#e2e8f0" strokeWidth="2" fill="none" />
                <path d="M 50% 58% L 50% 78%"
                    stroke={isLoadActive ? "#f97316" : "transparent"}
                    strokeWidth="3" fill="none" strokeDasharray="8 4"
                    style={{ animation: `${flowAnimation} 1s linear infinite` }}
                />
            </Box>
        </Box>
    );
}
