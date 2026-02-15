"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Avatar,
    Divider,
    useTheme,
    useMediaQuery
} from "@mui/material";
import {
    Dashboard as DashboardIcon,
    History as HistoryIcon,
    Bolt as ZapIcon,
    WbSunny as SunIcon,
    ChevronLeft
} from "@mui/icons-material";
import { useState } from "react";

const navigation = [
    { name: "Overview", href: "/", icon: <DashboardIcon /> },
    { name: "History", href: "/history", icon: <HistoryIcon /> },
    { name: "Analysis", href: "/analysis", icon: <ZapIcon /> },
    { name: "Devices", href: "/devices", icon: <SunIcon /> },
];

const drawerWidth = 240;

export function Sidebar({ mobileOpen, onClose }: { mobileOpen?: boolean, onClose?: () => void }) {
    const pathname = usePathname();
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

    const drawerContent = (
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}>
                <Box sx={{
                    bgcolor: "primary.light",
                    p: 1,
                    borderRadius: 2,
                    display: "flex",
                    color: "primary.main"
                }}>
                    <SunIcon />
                </Box>
                <Typography variant="h6" fontWeight="bold" color="text.primary">
                    SolarDash
                </Typography>
            </Box>

            <List sx={{ flex: 1, px: 2 }}>
                {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <ListItem key={item.name} disablePadding sx={{ mb: 1 }}>
                            <ListItemButton
                                component={Link}
                                href={item.href}
                                selected={isActive}
                                sx={{
                                    borderRadius: 3,
                                    "&.Mui-selected": {
                                        bgcolor: "primary.main",
                                        color: "primary.contrastText",
                                        "&:hover": { bgcolor: "primary.dark" },
                                        "& .MuiListItemIcon-root": { color: "inherit" }
                                    },
                                    "&:hover": {
                                        bgcolor: "rgba(0,0,0,0.04)"
                                    }
                                }}
                            >
                                <ListItemIcon sx={{ minWidth: 40, color: isActive ? "inherit" : "text.secondary" }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.name}
                                    primaryTypographyProps={{ fontWeight: isActive ? 600 : 400 }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>

            <Box sx={{ p: 2 }}>
                <Box sx={{
                    p: 2,
                    borderRadius: 4,
                    bgcolor: "rgba(255,255,255,0.5)",
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    backdropFilter: "blur(10px)"
                }}>
                    <Avatar sx={{ bgcolor: "secondary.main" }}>JD</Avatar>
                    <Box>
                        <Typography variant="subtitle2" fontWeight="bold">John Doe</Typography>
                        <Typography variant="caption" color="text.secondary">Premium User</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );

    return (
        <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
            {/* Mobile Temporary Drawer */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                ModalProps={{ keepMounted: true }}
                sx={{
                    display: { xs: "block", md: "none" },
                    "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth },
                }}
            >
                {drawerContent}
            </Drawer>

            {/* Desktop Permanent Drawer */}
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: "none", md: "block" },
                    "& .MuiDrawer-paper": {
                        boxSizing: "border-box",
                        width: drawerWidth,
                        border: "none",
                        bgcolor: "transparent", // Handled by global theme override
                        height: "100vh",
                    },
                }}
                open
            >
                {drawerContent}
            </Drawer>
        </Box>
    );
}
