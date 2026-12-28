import { memo, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import RequestFilterFields from "./RequestFilterFields";
import RequestsMobileFilters from "./RequestsMobileFilters";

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
  const [codeInput, setCodeInput] = useState(filters.requestId || "");
  const [phoneInput, setPhoneInput] = useState(filters.leadPhone || "");
  const [primaryRequestInput, setPrimaryRequestInput] = useState(
    filters.primaryRequest || "",
  );

  useEffect(() => {
    setCodeInput(filters.requestId || "");
  }, [filters.requestId]);

  useEffect(() => {
    setPhoneInput(filters.leadPhone || "");
  }, [filters.leadPhone]);

  useEffect(() => {
    setPrimaryRequestInput(filters.primaryRequest || "");
  }, [filters.primaryRequest]);

  const activeFiltersCount = [
    filters.requestId,
    filters.leadPhone,
    filters.requestTypeId,
    filters.stageId,
    filters.countryId,
    filters.governorateId,
    filters.centerId,
    filters.organization,
    filters.departmentId,
    filters.sourceId,
    filters.dateFrom,
    filters.dateTo,
    filters.primaryRequest,
    filters.assignedTo,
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
        primaryRequestInput={primaryRequestInput}
        onPrimaryRequestInputChange={setPrimaryRequestInput}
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

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    onFilterChange("requestId", codeInput.trim());
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    onFilterChange("leadPhone", phoneInput.trim());
  };

  const handlePrimaryRequestSubmit = (e) => {
    e.preventDefault();
    onFilterChange("primaryRequest", primaryRequestInput.trim());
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
          <RequestFilterFields
            filters={filters}
            codeInput={codeInput}
            onCodeInputChange={setCodeInput}
            onCodeSubmit={handleCodeSubmit}
            phoneInput={phoneInput}
            onPhoneInputChange={setPhoneInput}
            onPhoneSubmit={handlePhoneSubmit}
            primaryRequestInput={primaryRequestInput}
            onPrimaryRequestInputChange={setPrimaryRequestInput}
            onPrimaryRequestSubmit={handlePrimaryRequestSubmit}
            onFilterChange={onFilterChange}
            sortValue={sortValue}
            onSortChange={onSortChange}
            canViewAll={canViewAll}
            scope={scope}
          />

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

          {canToggleScope && (
            <Button
              variant={viewScope === "all" ? "contained" : "outlined"}
              color={viewScope === "all" ? "secondary" : "primary"}
              size="small"
              fullWidth
              startIcon={
                viewScope === "all" ? (
                  <PersonOutlinedIcon />
                ) : (
                  <GroupsOutlinedIcon />
                )
              }
              onClick={handleToggleScope}
              sx={{ height: 36, whiteSpace: "nowrap" }}
            >
              {scopeToggleLabel}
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
