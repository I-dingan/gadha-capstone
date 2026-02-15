"use client";

import { Box, Card, CardContent, Chip, Grid, Typography, Stack } from "@mui/material";
import {
    Bolt as InverterIcon,
    Router as LoggerIcon,
    Sensors as SensorIcon,
    Help as UnknownIcon,
    CheckCircle as OnlineIcon,
    Error as OfflineIcon
} from "@mui/icons-material";

// Define a basic interface based on typical Solarman response
interface Device {
    id: number;
    deviceSn: string;
    deviceName: string; // or name?
    deviceType: string; // "INVERTER", "LOGGER", etc.
    status: number; // 1 = Online, 2 = Offline (guessing, will verify)
    lastUpdateTime?: number;
    // Add other fields as discovered
    productName?: string;
}

const getIcon = (type: string) => {
    const t = (type || "").toUpperCase();
    if (t.includes("INVERTER")) return <InverterIcon />;
    if (t.includes("LOGGER") || t.includes("MODULE")) return <LoggerIcon />;
    if (t.includes("METER") || t.includes("SENSOR")) return <SensorIcon />;
    return <UnknownIcon />;
};

export default function DeviceList({ devices }: { devices: Device[] }) {

    if (!devices || devices.length === 0) {
        return (
            <Box textAlign="center" py={5}>
                <Typography color="text.secondary">No devices found for this station.</Typography>
            </Box>
        );
    }

    return (
        <Grid container spacing={3}>
            {devices.map((device) => (
                <Grid item xs={12} md={6} lg={4} key={device.id || device.deviceSn}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                <Box display="flex" gap={2} alignItems="center">
                                    <Box p={1} bgcolor="primary.light" color="primary.main" borderRadius={2}>
                                        {getIcon(device.deviceType)}
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight="bold">
                                            {device.deviceName || device.productName || "Unknown Device"}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            SN: {device.deviceSn}
                                        </Typography>
                                    </Box>
                                </Box>
                                <Chip
                                    label={device.status === 1 ? "Online" : "Offline"}
                                    color={device.status === 1 ? "success" : "default"}
                                    size="small"
                                    icon={device.status === 1 ? <OnlineIcon /> : <OfflineIcon />}
                                />
                            </Box>

                            <Stack spacing={1}>
                                <Box display="flex" justifyContent="space-between">
                                    <Typography variant="body2" color="text.secondary">Type</Typography>
                                    <Typography variant="body2" fontWeight="medium">{device.deviceType}</Typography>
                                </Box>
                                {/* Add more fields if available */}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
        </Grid>
    );
}
