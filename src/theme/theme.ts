"use client";

import { createTheme } from "@mui/material/styles";
import { Inter } from "next/font/google";

const inter = Inter({
    weight: ["300", "400", "500", "700"],
    subsets: ["latin"],
    display: "swap",
});

const theme = createTheme({
    palette: {
        mode: "light",
        primary: {
            main: "#3b82f6", // Blue
        },
        secondary: {
            main: "#10b981", // Emerald
        },
        background: {
            default: "#f8fafc", // Slate 50
            paper: "rgba(255, 255, 255, 0.7)", // Frosted base
        },
        text: {
            primary: "#1e293b", // Slate 800
            secondary: "#64748b", // Slate 500
        },
    },
    typography: {
        fontFamily: inter.style.fontFamily,
        h1: { fontSize: "2rem", fontWeight: 700 },
        h2: { fontSize: "1.5rem", fontWeight: 600 },
        h3: { fontSize: "1.25rem", fontWeight: 600 },
        body1: { fontSize: "1rem" },
        body2: { fontSize: "0.875rem" },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundImage: "radial-gradient(at 0% 0%, hsla(253,16%,7%,1) 0, transparent 50%), radial-gradient(at 50% 0%, hsla(225,39%,30%,1) 0, transparent 50%), radial-gradient(at 100% 0%, hsla(339,49%,30%,1) 0, transparent 50%)",
                    // Subtle gradient or just clean slate
                    // Let's use a very subtle light gradient
                    background: "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)",
                    minHeight: "100vh",
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backdropFilter: "blur(20px)",
                    backgroundColor: "rgba(255, 255, 255, 0.65)",
                    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.07)",
                    borderRadius: "16px",
                    border: "1px solid rgba(255, 255, 255, 0.4)",
                    transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
                    "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 12px 40px 0 rgba(31, 38, 135, 0.15)",
                    }
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backdropFilter: "blur(20px)",
                    backgroundColor: "rgba(255, 255, 255, 0.65)",
                    borderRadius: "16px",
                    border: "1px solid rgba(255, 255, 255, 0.4)",
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: "12px",
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: "none",
                    "&:hover": {
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }
                },
                contained: {
                    background: "linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)",
                    color: "white",
                }
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backdropFilter: "blur(10px)",
                    backgroundColor: "rgba(255, 255, 255, 0.5)",
                    boxShadow: "none",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.3)",
                    color: "#1e293b"
                }
            }
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backdropFilter: "blur(10px)",
                    backgroundColor: "rgba(255, 255, 255, 0.6)",
                    borderRight: "1px solid rgba(255, 255, 255, 0.4)",
                }
            }
        }
    },
});

export default theme;
