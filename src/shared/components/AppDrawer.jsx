import { memo, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
  Tooltip,
  Typography,
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import EventNoteOutlinedIcon from "@mui/icons-material/EventNoteOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import LogoutIcon from "@mui/icons-material/Logout";
import { useTranslation } from "react-i18next";
import logo from "../../core/assests/images/logo2.png";
import { useAuth } from "../../features/auth/context/AuthContext";
import { ROUTE_ROLES } from "../../app/routePermissions";

const DRAWER_WIDTH = 250;

const AppDrawer = memo(function AppDrawer({ open, onToggle, isMobile = false }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const menuItems = useMemo(() => {
    const items = [
      {
        path: "/dashboard",
        label: t("drawer.dashboard"),
        icon: <DashboardOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.dashboard,
      },
      {
        path: "/requests",
        label: t("drawer.requests"),
        icon: <AssignmentOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.requests,
      },
      {
        path: "/reminders",
        label: t("drawer.reminders"),
        icon: <NotificationsActiveOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.reminders,
      },
      {
        path: "/organizations",
        label: t("drawer.organizations"),
        icon: <BusinessOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.organizations,
      },
      {
        path: "/oya-leads",
        label: t("drawer.oya_leads"),
        icon: <AutoAwesomeOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.oyaLeads,
      },
      {
        path: "/daily-reports",
        label: t("drawer.daily_reports"),
        icon: <EventNoteOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.dailyReports,
      },
      {
        path: "/admin-reports",
        label: t("drawer.admin_reports"),
        icon: <AssessmentOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.adminReports,
      },
      {
        path: "/settings",
        label: t("drawer.settings"),
        icon: <SettingsOutlinedIcon fontSize="small" />,
        roles: ROUTE_ROLES.settings,
      },
    ];

    return items.filter((item) => item.roles.includes(user?.roleCode));
  }, [t, user?.roleCode]);

  return (
    <Drawer
      open={open}
      variant={isMobile ? "temporary" : "persistent"}
      onClose={isMobile ? onToggle : undefined}
      anchor="left"
      sx={{
        width: open ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        transition: "width 0.2s ease",
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
          boxSizing: "border-box",
          bgcolor: "background.paper",
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        },
      }}
    >
      {/* الجزء العلوي: الشعار + القائمة */}
      <Box>
        <Box
          sx={{
            px: 2,
            py: 1.75,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              minWidth: 0,
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="Nile Trade"
              sx={{
                height: 34,
                maxWidth: 110,
                objectFit: "contain",
                flexShrink: 0,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle1" noWrap>
                {t("brand.name")}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                display="block"
              >
                {t("brand.subtitle")}
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={onToggle}
            size="small"
            sx={{ color: "text.secondary" }}
          >
            <MenuOpenIcon fontSize="small" />
          </IconButton>
        </Box>

        <Divider />

        <List
          sx={{
            px: 1.5,
            py: 2,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
          }}
        >
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <ListItem key={item.path} disablePadding>
                <ListItemButton
                  selected={isActive}
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) onToggle();
                  }}
                  sx={{
                    borderRadius: 2,
                    py: 1,
                    color: isActive ? "primary.main" : "text.secondary",
                    "&.Mui-selected": {
                      bgcolor: "primary.light",
                      color: "primary.main",
                      "&:hover": { bgcolor: "primary.light" },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 34, color: "inherit" }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      variant: "body1",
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
                        bgcolor: "statuses.neutral.bg",
                        color: "text.secondary",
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

      {/* الجزء السفلي: بيانات الموظف الحالي + تسجيل الخروج */}
      <Box>
        <Divider />
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              minWidth: 0,
            }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: "primary.light",
                color: "primary.main",
                fontSize: "0.85rem",
                fontWeight: 700,
              }}
            >
              {user?.initials || "أم"}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body1" fontWeight={600} noWrap>
                {user?.fullName}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                display="block"
              >
                {t(`topbar.roles.${user?.roleCode || "sales"}`)}
              </Typography>
            </Box>
          </Box>

          <Tooltip title="تسجيل الخروج">
            <IconButton onClick={logout} size="small" color="error">
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Drawer>
  );
});

export default AppDrawer;
