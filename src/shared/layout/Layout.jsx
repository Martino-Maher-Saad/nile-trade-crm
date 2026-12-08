import { useCallback, useState } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import AppDrawer from '../components/AppDrawer';
import Topbar from '../components/Topbar';

/**
 * الـ Layout الرئيسي للتطبيق:
 * - يحتفظ بحالة فتح/قفل السايدبار محلياً حتى لا يتأثر App.jsx
 * - يستخدم <Outlet /> من react-router-dom لعرض الصفحة الحالية
 */
export default function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(true);

  const handleToggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => !prev);
  }, []);

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
      <AppDrawer open={drawerOpen} onToggle={handleToggleDrawer} />

      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }}>
        <Topbar drawerOpen={drawerOpen} onOpenDrawer={handleToggleDrawer} />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflowY: 'auto',
            p: 3,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
