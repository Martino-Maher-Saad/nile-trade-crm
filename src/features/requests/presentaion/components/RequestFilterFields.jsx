import { memo, useMemo } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";
import { useLookups } from "../../../../shared/lookups/useLookups";
import OrganizationAutocomplete from "./OrganizationAutocomplete";

const SORT_OPTIONS = [
  { value: "lastActivityAt:desc", label: "آخر نشاط (الأحدث)" },
  { value: "lastActivityAt:asc", label: "آخر نشاط (الأقدم)" },
  { value: "createdAt:desc", label: "تاريخ الإضافة (الأحدث)" },
  { value: "createdAt:asc", label: "تاريخ الإضافة (الأقدم)" },
];

const RequestFilterFields = memo(function RequestFilterFields({
  filters,
  phoneInput,
  onPhoneInputChange,
  onPhoneSubmit,
  primaryRequestInput,
  onPrimaryRequestInputChange,
  onPrimaryRequestSubmit,
  onFilterChange,
  sortValue,
  onSortChange,
  canViewAll = false,
  scope = null,
}) {
  const { data: lookups } = useLookups();
  const departmentOptions = scope?.canToggleScope
    ? scope.allowedDepartments
    : lookups?.departments ?? [];
  const employeeOptions = scope?.canToggleScope
    ? scope.allowedEmployees
    : lookups?.employees ?? [];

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

  return (
    <>
      <Box component="form" onSubmit={onPhoneSubmit}>
        <TextField
          fullWidth
          size="small"
          label="رقم العميل (Enter)"
          placeholder="010..."
          value={phoneInput}
          onChange={(e) => onPhoneInputChange(sanitizeDigitsOnly(e.target.value))}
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

      <OrganizationAutocomplete
        label="فلتر بالمؤسسة"
        value={filters.organization}
        onChange={(org) => onFilterChange("organization", org)}
      />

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

      <Box component="form" onSubmit={onPrimaryRequestSubmit}>
        <TextField
          fullWidth
          size="small"
          label="الطلب الرئيسي (Enter)"
          placeholder="معدات..."
          value={primaryRequestInput}
          onChange={(e) => onPrimaryRequestInputChange(e.target.value)}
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
    </>
  );
});

export default RequestFilterFields;
