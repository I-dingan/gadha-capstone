"use client";

import ThemeRegistry from "@/components/ThemeRegistry/ThemeRegistry";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Box, CssBaseline } from "@mui/material";
import { useState } from "react";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          <Box sx={{ display: "flex", minHeight: "100vh" }}>
            <CssBaseline />
            <Sidebar mobileOpen={mobileOpen} onClose={handleDrawerToggle} />
            <Box component="main" sx={{ flexGrow: 1, p: 0, width: { sm: `calc(100% - 240px)` }, display: "flex", flexDirection: "column" }}>
              <Header onMenuClick={handleDrawerToggle} />
              <Box sx={{ p: { xs: 2, md: 3 }, flexGrow: 1, overflow: "auto" }}>
                {children}
              </Box>
            </Box>
          </Box>
        </ThemeRegistry>
      </body>
    </html>
  );
}
