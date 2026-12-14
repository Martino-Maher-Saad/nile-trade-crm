import { memo, useEffect, useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import OrganizationFilterFields from "./OrganizationFilterFields";
import OrganizationsMobileFilters from "./OrganizationsMobileFilters";

const OrganizationsFilterBar = memo(function OrganizationsFilterBar({
  filters,
  onFilterChange,
  onReset,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  isMobile = false,
}) {
  const [nameInput, setNameInput] = useState(filters.query || "");

  useEffect(() => {
    setNameInput(filters.query || "");
  }, [filters.query]);

  const activeFiltersCount = [
    filters.query,
    filters.governorateId,
    filters.centerId,
  ].filter(Boolean).length;

  if (isMobile) {
    return (
      <OrganizationsMobileFilters
        filters={filters}
        nameInput={nameInput}
        onNameInputChange={setNameInput}
        onFilterChange={onFilterChange}
        onReset={onReset}
        onOpenAdd={onOpenAdd}
        onRefresh={onRefresh}
        isFetching={isFetching}
        totalCount={totalCount}
        activeFiltersCount={activeFiltersCount}
      />
    );
  }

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
          <OrganizationFilterFields
            filters={filters}
            nameInput={nameInput}
            onNameInputChange={setNameInput}
            onSearchSubmit={handleSearchSubmit}
            onFilterChange={onFilterChange}
          />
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

          {activeFiltersCount > 0 && (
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
