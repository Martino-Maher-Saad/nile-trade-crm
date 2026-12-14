import { memo, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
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
  isMobile = false,
}) {
  const { data: lookups } = useLookups();
  const [phoneInput, setPhoneInput] = useState(filters.leadPhone || "");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  const activeFiltersCount = [
    filters.leadPhone,
    filters.requestTypeId,
    filters.stageId,
    filters.governorateId,
    filters.centerId,
    filters.organization,
    filters.assignedTo,
  ].filter(Boolean).length;

  const hasActiveFilters = Boolean(searchQuery || activeFiltersCount > 0);

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    onFilterChange("leadPhone", phoneInput.trim());
    if (isMobile) setMobileFiltersOpen(false);
  };

  const filterFields = (
    <>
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

      {canViewAll && (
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
      )}
    </>
  );

  // نسخة الموبايل: صف واحد مضغوط فيه زرار الفلاتر (يفتح صفحة كاملة) + طلب جديد + تحديث
  if (isMobile) {
    return (
      <>
        <Paper
          elevation={0}
          sx={{
            p: 1.25,
            border: 1,
            borderColor: "divider",
            borderRadius: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Button
                size="small"
                variant={activeFiltersCount ? "contained" : "outlined"}
                startIcon={<FilterListIcon />}
                onClick={() => setMobileFiltersOpen(true)}
              >
                الفلاتر{activeFiltersCount ? ` (${activeFiltersCount})` : ""}
              </Button>

              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                ({totalCount})
              </Typography>
            </Stack>

            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <IconButton
                size="small"
                onClick={onRefresh}
                disabled={isFetching}
                sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>

              {canCreate && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={onOpenAdd}
                >
                  طلب جديد
                </Button>
              )}
            </Stack>
          </Stack>

          {searchQuery && (
            <Box sx={{ mt: 1 }}>
              <Chip
                color="primary"
                variant="outlined"
                size="small"
                label={`بحث (${searchModeLabel}): ${searchQuery}`}
                onDelete={onClearGlobalSearch}
              />
            </Box>
          )}
        </Paper>

        {/* صفحة الفلاتر الكاملة على الموبايل */}
        <Dialog
          fullScreen
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
        >
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontWeight: 700,
            }}
          >
            فلاتر الطلبات
            <IconButton onClick={() => setMobileFiltersOpen(false)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2}>{filterFields}</Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5, justifyContent: "space-between" }}>
            <Button
              color="inherit"
              startIcon={<ClearAllIcon />}
              onClick={() => {
                onReset();
                setMobileFiltersOpen(false);
              }}
            >
              مسح الكل
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                if (phoneInput.trim() !== (filters.leadPhone || "")) {
                  onFilterChange("leadPhone", phoneInput.trim());
                }
                setMobileFiltersOpen(false);
              }}
            >
              عرض النتائج ({totalCount})
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  }

  // نسخة الكمبيوتر: نفس التصميم الحالي بدون تغيير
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
          {filterFields}

          {!canViewAll && (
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
