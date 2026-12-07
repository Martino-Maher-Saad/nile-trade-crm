import { memo, useMemo } from 'react';
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined';
import PrecisionManufacturingOutlinedIcon from '@mui/icons-material/PrecisionManufacturingOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import { useTranslation } from 'react-i18next';
import logo from '../../core/assests/images/logo2.png';

const DRAWER_WIDTH = 250;

const AppDrawer = memo(function AppDrawer({ open, onToggle, activeKey, onSelect }) {
  const { t } = useTranslation();

  const menuItems = useMemo(
    () => [
      { key: 'dashboard', label: t('drawer.dashboard'), icon: <DashboardOutlinedIcon fontSize="small" /> },
      { key: 'requests', label: t('drawer.requests'), icon: <AssignmentOutlinedIcon fontSize="small" /> },
      { key: 'leads', label: t('drawer.leads'), icon: <PeopleOutlinedIcon fontSize="small" /> },
      { key: 'organizations', label: t('drawer.organizations'), icon: <BusinessOutlinedIcon fontSize="small" /> },
      { key: 'daily_reports', label: t('drawer.daily_reports'), icon: <EventNoteOutlinedIcon fontSize="small" /> },
      { key: 'catalogs', label: t('drawer.catalogs'), icon: <PrecisionManufacturingOutlinedIcon fontSize="small" />, badge: 75 },
      { key: 'settings', label: t('drawer.settings'), icon: <SettingsOutlinedIcon fontSize="small" /> },
    ],
    [t]
  );

  return (
    <Drawer
      open={open}
      variant="persistent"
      anchor="left"
      sx={{
        width: open ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        transition: 'width 0.2s ease',
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        },
      }}
    >
      {/* الجزء العلوي: الشعار + القائمة */}
      <Box>
        <Box
          sx={{
            px: 2,
            py: 1.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
            <Box
              component="img"
              src={logo}
              alt="Nile Trade"
              sx={{ height: 34, maxWidth: 110, objectFit: 'contain', flexShrink: 0 }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {t('brand.name')}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {t('brand.subtitle')}
              </Typography>
            </Box>
          </Box>

          <IconButton onClick={onToggle} size="small" sx={{ color: 'text.secondary' }}>
            <MenuOpenIcon fontSize="small" />
          </IconButton>
        </Box>

        <Divider />

        <List sx={{ px: 1.5, py: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {menuItems.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <ListItem key={item.key} disablePadding>
                <ListItemButton
                  selected={isActive}
                  onClick={() => onSelect(item.key)}
                  sx={{
                    borderRadius: 2,
                    py: 1,
                    color: isActive ? 'primary.main' : 'text.secondary',
                    '&.Mui-selected': {
                      bgcolor: 'primary.light',
                      color: 'primary.main',
                      '&:hover': { bgcolor: 'primary.light' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 34, color: 'inherit' }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      variant: 'body1',
                      fontWeight: isActive ? 600 : 400,
                    }}
                  />
                  {item.badge && (
                    <Box
                      component="span"
                      sx={{
                        px: 1,
                        py: 0.2,
                        borderRadius: 99,
                        bgcolor: 'statuses.neutral.bg',
                        color: 'text.secondary',
                      }}
                    >
                      <Typography variant="caption">{item.badge}</Typography>
                    </Box>
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* الجزء السفلي: بيانات الموظف الحالي كما في 1.png و 3.png */}
      <Box>
        <Divider />
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              bgcolor: 'primary.light',
              color: 'primary.main',
              fontSize: '0.85rem',
              fontWeight: 700,
            }}
          >
            أم
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body1" fontWeight={600} noWrap>
              أحمد المنشاوي
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {t('topbar.roles.sales_manager')}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
});

export default AppDrawer;
