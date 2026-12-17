import { memo, useEffect, useState } from "react";
import {
  Box,
  IconButton,
  InputBase,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { sanitizeDigitsOnly } from "../../core/utils/phoneUtils";
import TopbarMobileSearch from "./TopbarMobileSearch";

const PAGE_TITLES = {
  "/dashboard": "لوحة التحكم التنفيذية",
  "/requests": "سجل الطلبات",
  "/organizations": "المؤسسات والمصانع",
  "/daily-reports": "التقرير اليومي",
  "/settings": "إعدادات النظام",
};

const PLACEHOLDERS = {
  phone: "بحث عام برقم العميل (Enter)...",
  leadName: "بحث عام باسم العميل (Enter)...",
  orgName: "بحث عام باسم المؤسسة (Enter)...",
};

const Topbar = memo(function Topbar({
  drawerOpen,
  onOpenDrawer,
  isMobile = false,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  const [searchMode, setSearchMode] = useState(
    searchParams.get("mode") || "phone",
  );
  const [searchText, setSearchText] = useState(searchParams.get("q") || "");

  useEffect(() => {
    setSearchText(searchParams.get("q") || "");
    if (searchParams.get("mode")) {
      setSearchMode(searchParams.get("mode"));
    }
  }, [searchParams]);

  const pageTitle = PAGE_TITLES[pathname] || "Nile Trade CRM";

  const handleModeChange = (nextMode) => {
    if (!nextMode) return;
    setSearchMode(nextMode);
    if (nextMode === "phone") {
      setSearchText((prev) => sanitizeDigitsOnly(prev));
    }
  };

  const handleTextChange = (val) => {
    setSearchText(searchMode === "phone" ? sanitizeDigitsOnly(val) : val);
  };

  const submitSearch = (e) => {
    e?.preventDefault();
    const raw = searchMode === "phone" ? sanitizeDigitsOnly(searchText) : searchText;
    const trimmed = raw.trim();
    if (!trimmed) {
      navigate("/requests");
      return;
    }
    navigate(
      `/requests?mode=${encodeURIComponent(searchMode)}&q=${encodeURIComponent(trimmed)}`,
    );
  };

  const handleClear = () => {
    setSearchText("");
    navigate("/requests");
  };

  return (
    <Box
      component="header"
      sx={{
        bgcolor: "background.paper",
        borderBottom: 1,
        borderColor: "divider",
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          height: { xs: 56, md: 64 },
          px: { xs: 1.5, md: 2.5 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
          {(isMobile || !drawerOpen) && (
            <IconButton
              onClick={onOpenDrawer}
              size="small"
              sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
            >
              <MenuIcon fontSize="small" />
            </IconButton>
          )}
          <Typography variant={isMobile ? "subtitle1" : "h6"} fontWeight={700} noWrap>
            {pageTitle}
          </Typography>
        </Box>

        {!isMobile && (
          <Box
            component="form"
            onSubmit={submitSearch}
            sx={{
              display: "flex",
              alignItems: "center",
              flexGrow: 1,
              maxWidth: 620,
              bgcolor: "background.subtle",
              border: 1,
              borderColor: "divider",
              borderRadius: 99,
              px: 1.5,
              py: 0.4,
              gap: 1,
            }}
          >
            <Tooltip title="بحث عام في كل طلبات الشركة (Enter)">
              <IconButton type="submit" size="small" sx={{ p: 0.5 }}>
                <SearchIcon fontSize="small" sx={{ color: "text.muted" }} />
              </IconButton>
            </Tooltip>

            <InputBase
              value={searchText}
              onChange={(e) => handleTextChange(e.target.value)}
              inputProps={{ inputMode: searchMode === "phone" ? "numeric" : "text" }}
              placeholder={PLACEHOLDERS[searchMode]}
              sx={{ flexGrow: 1, fontSize: "0.9rem" }}
            />

            {searchText && (
              <Tooltip title="مسح البحث">
                <IconButton size="small" onClick={handleClear} sx={{ p: 0.4 }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            <ToggleButtonGroup
              value={searchMode}
              exclusive
              onChange={(_, next) => handleModeChange(next)}
              size="small"
              sx={{
                "& .MuiToggleButton-root": {
                  border: 0,
                  borderRadius: 99,
                  px: 1.25,
                  py: 0.35,
                  fontSize: "0.78rem",
                  color: "text.secondary",
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "background.paper",
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                },
              }}
            >
              <ToggleButton value="phone">رقم العميل</ToggleButton>
              <ToggleButton value="leadName">اسم العميل</ToggleButton>
              <ToggleButton value="orgName">اسم المؤسسة</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        )}
      </Box>

      {isMobile && (
        <TopbarMobileSearch
          searchMode={searchMode}
          onSearchModeChange={handleModeChange}
          searchText={searchText}
          onSearchTextChange={handleTextChange}
          onSubmit={submitSearch}
          onClear={handleClear}
        />
      )}
    </Box>
  );
});

export default Topbar;
