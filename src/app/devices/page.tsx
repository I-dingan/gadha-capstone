import { Box, Typography } from "@mui/material";
import { getSystemDevices } from "@/actions/solar-data";
import DeviceList from "@/components/DeviceList";

// Server Component
export default async function DevicesPage() {
    const devices = await getSystemDevices();

    return (
        <Box>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
                Device Management
            </Typography>
            <Typography color="text.secondary" mb={4}>
                Overview of all connected devices in your solar station.
            </Typography>

            <DeviceList devices={devices} />
        </Box>
    );
}
