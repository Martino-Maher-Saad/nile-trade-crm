import { memo, useMemo } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  MenuItem,
  TextField,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useLookups } from "../../../../shared/lookups/useLookups";

const OrganizationFilterFields = memo(function OrganizationFilterFields({
  filters,
  nameInput,
  onNameInputChange,
  onSearchSubmit,
  onFilterChange,
}) {
  const { data: lookups } = useLookups();

  const filteredCenters = useMemo(() => {
    if (!filters.governorateId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(filters.governorateId),
    );
  }, [lookups?.centers, filters.governorateId]);

  return (
    <>
      <Box component="form" onSubmit={onSearchSubmit}>
        <TextField
          fullWidth
          size="small"
          label="بحث باسم المؤسسة (Enter)"
          placeholder="مثال: مطاحن..."
          value={nameInput}
          onChange={(e) => onNameInputChange(e.target.value)}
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
    </>
  );
});

export default OrganizationFilterFields;
