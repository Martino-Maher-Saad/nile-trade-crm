import { memo, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import { useLookups } from "../../../../shared/lookups/useLookups";
import OrganizationAutocomplete from "./OrganizationAutocomplete";

const SORT_OPTIONS = [
  { value: "lastActivityAt:desc", label: "آخر نشاط (الأحدث)" },
  { value: "lastActivityAt:asc", label: "آخر نشاط (الأقدم)" },
  { value: "createdAt:desc", label: "تاريخ الإضافة (الأحدث)" },
  { value: "createdAt:asc", label: "تاريخ الإضافة (الأقدم)" },
];

const RequestsFilterBar = memo(function RequestsFilterBar({
  filters,
  onFilterChange,
  onReset,
  sortValue,
  onSortChange,
  canViewAll = false,
  canCreate = false,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  searchQuery = "",
  searchModeLabel = "",
  onClearGlobalSearch,
}) {
  const { data: lookups } = useLookups();
  const [phoneInput, setPhoneInput] = useState(filters.leadPhone || "");

  useEffect(() => {
    setPhoneInput(filters.leadPhone || "");
  }, [filters.leadPhone]);

  const filteredStages = useMemo(() => {
    const stages = lookups?.requestStages ?? [];
    if (!filters.requestTypeId) return stages;
    return stages.filter(
      (s) => s.request_type_id === Number(filters.requestTypeId),
    );
  }, [lookups?.requestStages, filters.requestTypeId]);

  const filteredCenters = useMemo(() => {
    if (!filters.governorateId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(filters.governorateId),
    );
  }, [lookups?.centers, filters.governorateId]);

  const hasActiveFilters = Boolean(
    searchQuery ||
      filters.requestTypeId ||
      filters.stageId ||
      filters.governorateId ||
      filters.centerId ||
      filters.leadPhone ||
      filters.organization ||
      filters.assignedTo,
  );

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    onFilterChange("leadPhone", phoneInput.trim());
  };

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
        sx={{ alignItems: "stretch" }}
      >
        {/* شبكة الفلاتر */}
        <Box
          sx={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 1.25,
            alignItems: "start",
          }}
        >
          <Box component="form" onSubmit={handlePhoneSubmit}>
            <TextField
              fullWidth
              size="small"
              label="رقم العميل (Enter)"
              placeholder="010..."
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton type="submit" size="small" edge="end">
                        <SearchIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <TextField
            select
            fullWidth
            size="small"
            label="نوع الطلب"
            value={filters.requestTypeId}
            onChange={(e) => onFilterChange("requestTypeId", e.target.value)}
          >
            <MenuItem value="">الكل</MenuItem>
            {(lookups?.requestTypes ?? []).map((t) => (
              <MenuItem key={t.id} value={t.id}>
                {t.name_ar}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="المرحلة"
            value={filters.stageId}
            onChange={(e) => onFilterChange("stageId", e.target.value)}
          >
            <MenuItem value="">الكل</MenuItem>
            {filteredStages.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.name_ar}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="ترتيب حسب"
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="المحافظة"
            value={filters.governorateId}
            onChange={(e) => onFilterChange("governorateId", e.target.value)}
          >
            <MenuItem value="">الكل</MenuItem>
            {(lookups?.governorates ?? []).map((g) => (
              <MenuItem key={g.id} value={g.id}>
                {g.name_ar}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="المركز"
            value={filters.centerId}
            disabled={!filters.governorateId}
            onChange={(e) => onFilterChange("centerId", e.target.value)}
          >
            <MenuItem value="">الكل</MenuItem>
            {filteredCenters.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name_ar}
              </MenuItem>
            ))}
          </TextField>

          <OrganizationAutocomplete
            label="فلتر بالمؤسسة"
            value={filters.organization}
            onChange={(org) => onFilterChange("organization", org)}
          />

          {canViewAll ? (
            <TextField
              select
              fullWidth
              size="small"
              label="الموظف المسؤول"
              value={filters.assignedTo}
              onChange={(e) => onFilterChange("assignedTo", e.target.value)}
            >
              <MenuItem value="">الكل</MenuItem>
              {(lookups?.employees ?? []).map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.full_name}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 40,
                px: 1,
              }}
            >
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                الإجمالي: {totalCount}
              </Typography>
              {hasActiveFilters && (
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<ClearAllIcon />}
                  onClick={onReset}
                >
                  مسح
                </Button>
              )}
            </Box>
          )}
        </Box>

        {/* عمود الإجراءات السريعة (إضافة + تحديث + الإجمالي) */}
        <Stack
          spacing={1}
          sx={{
            minWidth: { lg: 155 },
            justifyContent: "space-between",
            borderInlineStart: { lg: 1 },
            borderColor: "divider",
            ps: { lg: 1.5 },
          }}
        >
          {canCreate && (
            <Button
              variant="contained"
              size="small"
              fullWidth
              startIcon={<AddIcon />}
              onClick={onOpenAdd}
              sx={{ height: 40 }}
            >
              طلب جديد
            </Button>
          )}

          <Stack
            direction="row"
            spacing={0.5}
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            {canViewAll && (
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                الإجمالي: {totalCount}
              </Typography>
            )}

            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", ms: "auto" }}>
              {canViewAll && hasActiveFilters && (
                <Tooltip title="مسح جميع الفلاتر">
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
            </Stack>
          </Stack>
        </Stack>
      </Stack>

      {searchQuery && (
        <Box sx={{ mt: 1 }}>
          <Chip
            color="primary"
            variant="outlined"
            size="small"
            label={`بحث عام (${searchModeLabel}): ${searchQuery}`}
            onDelete={onClearGlobalSearch}
          />
        </Box>
      )}
    </Paper>
  );
});

export default RequestsFilterBar;
