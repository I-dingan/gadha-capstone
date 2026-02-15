"use client";

import {
    AppBar,
    Toolbar,
    IconButton,
    Typography,
    InputBase,
    Badge,
    Avatar,
    Box,
    useTheme
} from "@mui/material";
import {
    Menu as MenuIcon,
    Search as SearchIcon,
    Notifications as NotificationsIcon
} from "@mui/icons-material";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
    const theme = useTheme();

    return (
        <AppBar position="sticky" color="transparent" elevation={0} sx={{ top: 0, zIndex: theme.zIndex.appBar }}>
            <Toolbar sx={{ justifyContent: "space-between", py: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={onMenuClick}
                        sx={{ display: { md: "none" } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Box>
                        <Typography variant="h6" fontWeight="bold" color="text.primary">
                            Overview
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: { md: "none" } }}>
                            SolarDash
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box sx={{
                        position: "relative",
                        display: { xs: "none", md: "block" },
                        bgcolor: "background.paper",
                        borderRadius: 50,
                        px: 2,
                        py: 0.5,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                    }}>
                        <SearchIcon sx={{ color: "text.secondary", verticalAlign: "middle", mr: 1 }} />
                        <InputBase placeholder="Search..." sx={{ fontSize: "0.875rem" }} />
                    </Box>

                    <IconButton sx={{ bgcolor: "background.paper", boxShadow: 1 }}>
                        <Badge badgeContent={4} color="error">
                            <NotificationsIcon color="action" />
                        </Badge>
                    </IconButton>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
