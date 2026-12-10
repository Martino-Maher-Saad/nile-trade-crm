import { memo, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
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

const OrganizationsFilterBar = memo(function OrganizationsFilterBar({
  filters,
  onFilterChange,
  onReset,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
}) {
  const { data: lookups } = useLookups();
  const [nameInput, setNameInput] = useState(filters.query || "");

  useEffect(() => {
    setNameInput(filters.query || "");
  }, [filters.query]);

  const filteredCenters = useMemo(() => {
    if (!filters.governorateId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(filters.governorateId),
    );
  }, [lookups?.centers, filters.governorateId]);

  const hasActiveFilters = Boolean(
    filters.query || filters.governorateId || filters.centerId,
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange("query", nameInput.trim());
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
        sx={{ alignItems: "center" }}
      >
        <Box
          sx={{
            flex: 1,
            width: "100%",
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 1.25,
          }}
        >
          <Box component="form" onSubmit={handleSearchSubmit}>
            <TextField
              fullWidth
              size="small"
              label="بحث باسم المؤسسة (Enter)"
              placeholder="مثال: مطاحن..."
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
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
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "flex-end",
            flexShrink: 0,
            borderInlineStart: { lg: 1 },
            borderColor: "divider",
            ps: { lg: 1.5 },
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
            الإجمالي: {totalCount}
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
            مؤسسة جديدة
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
});

export default OrganizationsFilterBar;
