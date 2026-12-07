import { useCallback, useState } from 'react';
import { Box } from '@mui/material';
import AppDrawer from '../components/AppDrawer';
import Topbar from '../components/Topbar';

/**
 * الـ Layout الرئيسي للتطبيق:
 * - يحتفظ بحالة فتح/قفل السايدبار محلياً حتى لا يتأثر App.jsx
 * - يستقبل {children} من الخارج حتى لا يعاد رسم الصفحات عند فتح/قفل السايدبار
 */
export default function Layout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [activeKey, setActiveKey] = useState('requests');

  const handleToggleDrawer = useCallback(() => {
    setDrawerOpen((prev) => !prev);
  }, []);

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
      <AppDrawer
        open={drawerOpen}
        onToggle={handleToggleDrawer}
        activeKey={activeKey}
        onSelect={setActiveKey}
      />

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
          {children}
        </Box>
      </Box>
    </Box>
  );
}
