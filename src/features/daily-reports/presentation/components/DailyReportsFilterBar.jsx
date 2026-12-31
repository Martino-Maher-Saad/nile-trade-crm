import { memo } from "react";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import TodayOutlinedIcon from "@mui/icons-material/TodayOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";

const DailyReportsFilterBar = memo(function DailyReportsFilterBar({
  filters,
  viewMode = "today",
  onToggleViewMode,
  onFilterChange,
  onReset,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  canToggleScope = false,
  isTopManager = false,
  viewScope = "mine",
  onToggleScope,
  employeeOptions = [],
}) {
  const hasActiveFilters = Boolean(filters.reportDate || filters.userId);
  const showEmployeeFilter = canToggleScope && viewScope === "all";

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "background.paper",
      }}
    >
      <Stack
        direction={{ xs: "column", lg: "row" }}
        spacing={1.5}
        sx={{ alignItems: { xs: "stretch", lg: "center" } }}
      >
        <Box
          sx={{
            flex: 1,
            width: "100%",
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: showEmployeeFilter ? "1fr 1fr" : "240px",
            },
            gap: 1.25,
          }}
        >
          <TextField
            type="date"
            fullWidth
            size="small"
            label="تاريخ محدد"
            value={filters.reportDate}
            onChange={(e) => onFilterChange("reportDate", e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {showEmployeeFilter && (
            <TextField
              select
              fullWidth
              size="small"
              label="فلتر بالموظف"
              value={filters.userId}
              onChange={(e) => onFilterChange("userId", e.target.value)}
            >
              <MenuItem value="">
                {isTopManager ? "جميع الموظفين" : "جميع موظفي أقسامي"}
              </MenuItem>
              {employeeOptions.map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.full_name}
                </MenuItem>
              ))}
            </TextField>
          )}
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: "wrap",
            gap: 1,
            flexShrink: 0,
            borderInlineStart: { lg: 1 },
            borderColor: "divider",
            ps: { lg: 1.5 },
          }}
        >
          {canToggleScope && (
            <Button
              variant={viewScope === "all" ? "contained" : "outlined"}
              color={viewScope === "all" ? "secondary" : "primary"}
              size="small"
              startIcon={
                viewScope === "all" ? (
                  <PersonOutlinedIcon fontSize="small" />
                ) : (
                  <GroupsOutlinedIcon fontSize="small" />
                )
              }
              onClick={onToggleScope}
              sx={{ height: 38, px: 1.5 }}
            >
              {viewScope === "all"
                ? "تقاريري فقط"
                : isTopManager
                  ? "تقارير الشركة"
                  : "تقارير أقسامي"}
            </Button>
          )}

          <Button
            variant={viewMode === "month" ? "outlined" : "contained"}
            color={viewMode === "month" ? "primary" : "secondary"}
            size="small"
            startIcon={
              viewMode === "month" ? (
                <TodayOutlinedIcon />
              ) : (
                <CalendarMonthOutlinedIcon />
              )
            }
            onClick={onToggleViewMode}
            sx={{ height: 38, px: 1.75 }}
          >
            {viewMode === "month"
              ? "تقارير اليوم فقط"
              : showEmployeeFilter
                ? "تقارير الشهر الحالي"
                : "كل تقاريري خلال الشهر الحالي"}
          </Button>

          <Typography
            variant="body2"
            color="text.secondary"
            fontWeight={700}
            noWrap
          >
            ({totalCount})
          </Typography>

          {hasActiveFilters && (
            <Tooltip title="الرجوع لتقارير اليوم">
              <IconButton size="small" onClick={onReset}>
                <ClearAllIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="تحديث من السيرفر">
            <span>
              <IconButton
                size="small"
                onClick={onRefresh}
                disabled={isFetching}
                sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={onOpenAdd}
            sx={{ height: 38, px: 2 }}
          >
            إضافة تقرير
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
});

export default DailyReportsFilterBar;
