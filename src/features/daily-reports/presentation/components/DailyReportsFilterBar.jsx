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
import { useLookups } from "../../../../shared/lookups/useLookups";

const DailyReportsFilterBar = memo(function DailyReportsFilterBar({
  filters,
  onFilterChange,
  onReset,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  isAdminOrDirector = false,
}) {
  const { data: lookups } = useLookups();
  const hasActiveFilters = Boolean(filters.reportDate || filters.userId);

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
        direction={{ xs: "column", md: "row" }}
        spacing={1.5}
        sx={{ alignItems: "center" }}
      >
        <Box
          sx={{
            flex: 1,
            width: "100%",
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: isAdminOrDirector ? "1fr 1fr" : "260px",
            },
            gap: 1.25,
          }}
        >
          <TextField
            type="date"
            fullWidth
            size="small"
            label="تصفية بالتاريخ"
            value={filters.reportDate}
            onChange={(e) => onFilterChange("reportDate", e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {isAdminOrDirector && (
            <TextField
              select
              fullWidth
              size="small"
              label="فلتر بالموظف"
              value={filters.userId}
              onChange={(e) => onFilterChange("userId", e.target.value)}
            >
              <MenuItem value="">جميع الموظفين</MenuItem>
              {(lookups?.employees ?? []).map((emp) => (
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
            flexShrink: 0,
            borderInlineStart: { md: 1 },
            borderColor: "divider",
            ps: { md: 1.5 },
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
            التقارير: {totalCount}
          </Typography>

          {hasActiveFilters && (
            <Tooltip title="مسح الفلاتر">
              <IconButton size="small" onClick={onReset}>
                <ClearAllIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="تحديث البيانات">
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
            sx={{ height: 40, px: 2 }}
          >
            إضافة تقرير
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
});

export default DailyReportsFilterBar;
