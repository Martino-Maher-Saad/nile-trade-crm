import { useCallback, useEffect, useState } from "react";
import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";
import { useIsMobile } from "../hooks/useIsMobile";
import AppDrawer from "../components/AppDrawer";
import Topbar from "../components/Topbar";

export default function Layout() {
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);

  useEffect(() => {
    setDrawerOpen(!isMobile);
  }, [isMobile]);

  const handleToggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => !prev);
  }, []);

  return (
    <Box
      sx={{ display: "flex", height: "100vh", bgcolor: "background.default" }}
    >
      <AppDrawer
        open={drawerOpen}
        onToggle={handleToggleDrawer}
        isMobile={isMobile}
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          minWidth: 0,
          minHeight: 0,
        }}
      >
        <Topbar
          drawerOpen={drawerOpen}
          onOpenDrawer={handleToggleDrawer}
          isMobile={isMobile}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflowY: "auto",
            px: { xs: 1.25, md: 2 },
            pt: { xs: 1, md: 1.25 },
            pb: { xs: 1.5, md: 2 },
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
