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
import ClearAllIcon from "@mui/icons-material/ClearAll";
import SearchIcon from "@mui/icons-material/Search";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";
import { useLookups } from "../../../../shared/lookups/useLookups";
import RequestsMobileFilters from "./RequestsMobileFilters";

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
  scope = null,
  viewScope = "mine",
  onViewScopeChange,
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

  const [codeInput, setCodeInput] = useState(filters.requestId || "");
  const [phoneInput, setPhoneInput] = useState(filters.leadPhone || "");

  useEffect(() => {
    setCodeInput(filters.requestId || "");
  }, [filters.requestId]);

  useEffect(() => {
    setPhoneInput(filters.leadPhone || "");
  }, [filters.leadPhone]);

  const departmentOptions = scope?.canToggleScope
    ? scope.allowedDepartments
    : lookups?.departments ?? [];
  const employeeOptions = scope?.canToggleScope
    ? scope.allowedEmployees
    : lookups?.employees ?? [];

  const filteredStages = useMemo(
    () => lookups?.requestStages ?? [],
    [lookups?.requestStages],
  );

  const filteredCenters = useMemo(() => {
    if (!filters.governorateId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(filters.governorateId),
    );
  }, [lookups?.centers, filters.governorateId]);

  const activeFiltersCount = [
    filters.requestId,
    filters.leadPhone,
    filters.stageId,
    filters.departmentId,
    filters.sourceId,
    filters.assignedTo,
    filters.dateFrom,
    filters.dateTo,
    filters.countryId,
    filters.governorateId,
    filters.centerId,
  ].filter(Boolean).length;

  const hasActiveFilters = Boolean(searchQuery || activeFiltersCount > 0);
  const canToggleScope = Boolean(scope?.canToggleScope);
  const scopeToggleLabel =
    viewScope === "all"
      ? "طلباتي فقط"
      : scope?.isTopManager
        ? "كل طلبات الشركة"
        : "كل طلبات أقسامي";

  const handleToggleScope = () => {
    onViewScopeChange?.(viewScope === "all" ? "mine" : "all");
  };

  if (isMobile) {
    return (
      <RequestsMobileFilters
        filters={filters}
        codeInput={codeInput}
        onCodeInputChange={setCodeInput}
        phoneInput={phoneInput}
        onPhoneInputChange={setPhoneInput}
        primaryRequestInput=""
        onPrimaryRequestInputChange={() => {}}
        onFilterChange={onFilterChange}
        onReset={onReset}
        sortValue={sortValue}
        onSortChange={onSortChange}
        canViewAll={canViewAll}
        scope={scope}
        viewScope={viewScope}
        onToggleScope={handleToggleScope}
        scopeToggleLabel={scopeToggleLabel}
        canCreate={canCreate}
        onOpenAdd={onOpenAdd}
        onRefresh={onRefresh}
        isFetching={isFetching}
        totalCount={totalCount}
        activeFiltersCount={activeFiltersCount}
        searchQuery={searchQuery}
        searchModeLabel={searchModeLabel}
        onClearGlobalSearch={onClearGlobalSearch}
      />
    );
  }

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    onFilterChange("leadPhone", phoneInput.trim());
  };

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    onFilterChange("requestId", codeInput.trim());
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 2.5,
        bgcolor: "background.paper",
      }}
    >
      <Stack spacing={1.5}>
        {/* الصف 1: رقم العميل | المرحلة | القسم | المصدر | الموظف | طلب جديد | طلباتي/الكل */}
        <Stack
          direction="row"
          spacing={0.75}
          sx={{ alignItems: "center", flexWrap: { xs: "wrap", lg: "nowrap" }, gap: 0.75 }}
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: canViewAll
                  ? "1.05fr 0.9fr 0.85fr 0.8fr 1fr"
                  : "1.1fr 0.95fr 0.9fr 0.85fr",
              },
              gap: 0.75,
            }}
          >
            <Box component="form" onSubmit={handlePhoneSubmit}>
              <TextField
                fullWidth
                size="small"
                label="رقم العميل"
                placeholder="010..."
                value={phoneInput}
                onChange={(e) =>
                  setPhoneInput(sanitizeDigitsOnly(e.target.value))
                }
                slotProps={{
                  htmlInput: { inputMode: "numeric" },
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
              label="القسم"
              value={filters.departmentId}
              onChange={(e) => onFilterChange("departmentId", e.target.value)}
            >
              <MenuItem value="">الكل</MenuItem>
              {scope?.isTopManager && (
                <MenuItem value="__none__">بدون قسم</MenuItem>
              )}
              {departmentOptions.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name_ar}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="المصدر"
              value={filters.sourceId}
              onChange={(e) => onFilterChange("sourceId", e.target.value)}
            >
              <MenuItem value="">الكل</MenuItem>
              {(lookups?.requestSources ?? []).map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name_ar}
                </MenuItem>
              ))}
            </TextField>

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
            spacing={0.75}
            sx={{ alignItems: "center", flexShrink: 0 }}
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
                onClick={handleToggleScope}
                sx={{ height: 38, px: 1.25, whiteSpace: "nowrap" }}
              >
                {scopeToggleLabel}
              </Button>
            )}
            {canCreate && (
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon fontSize="small" />}
                onClick={onOpenAdd}
                sx={{ height: 38, px: 1.5, whiteSpace: "nowrap" }}
              >
                طلب جديد
              </Button>
            )}
          </Stack>
        </Stack>

        {/* الصف 2: ترتيب حسب | التاريخ حسب | من | إلى | (الدولة/المحافظة/المركز) | كود الطلب | الإجمالي ومسح وريفريش */}
        <Stack
          direction="row"
          spacing={0.75}
          sx={{ alignItems: "center", flexWrap: { xs: "wrap", lg: "nowrap" }, gap: 0.75 }}
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "1fr 0.9fr 0.9fr 0.9fr 2fr 0.8fr",
              },
              gap: 0.75,
              alignItems: "center",
            }}
          >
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
              label="التاريخ حسب"
              value={filters.dateField || "created_at"}
              onChange={(e) => onFilterChange("dateField", e.target.value)}
            >
              <MenuItem value="created_at">تاريخ الإنشاء</MenuItem>
              <MenuItem value="last_activity_at">آخر نشاط</MenuItem>
            </TextField>

            <TextField
              type="date"
              fullWidth
              size="small"
              label="من تاريخ"
              value={filters.dateFrom || ""}
              onChange={(e) => onFilterChange("dateFrom", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <TextField
              type="date"
              fullWidth
              size="small"
              label="إلى تاريخ"
              value={filters.dateTo || ""}
              onChange={(e) => onFilterChange("dateTo", e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />

            <Stack direction="row" spacing={0.5}>
              <TextField
                select
                fullWidth
                size="small"
                label="الدولة"
                value={filters.countryId}
                onChange={(e) => onFilterChange("countryId", e.target.value)}
              >
                <MenuItem value="">الكل</MenuItem>
                {(lookups?.countries ?? []).map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name_ar}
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
            </Stack>

            <Box component="form" onSubmit={handleCodeSubmit}>
              <TextField
                fullWidth
                size="small"
                label="كود الطلب"
                placeholder="123"
                value={codeInput}
                onChange={(e) =>
                  setCodeInput(sanitizeDigitsOnly(e.target.value))
                }
                slotProps={{
                  htmlInput: { inputMode: "numeric" },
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
          </Box>

          <Stack
            direction="row"
            spacing={0.5}
            sx={{
              alignItems: "center",
              flexShrink: 0,
              borderInlineStart: { lg: 1 },
              borderColor: "divider",
              ps: { lg: 0.75 },
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
              noWrap
            >
              الإجمالي: {totalCount}
            </Typography>
            {hasActiveFilters && (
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

      {searchQuery && (
        <Box sx={{ mt: 0.75 }}>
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
