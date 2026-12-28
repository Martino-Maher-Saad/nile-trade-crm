import { memo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import CloseIcon from "@mui/icons-material/Close";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import RequestFilterFields from "./RequestFilterFields";

const RequestsMobileFilters = memo(function RequestsMobileFilters({
  filters,
  codeInput,
  onCodeInputChange,
  phoneInput,
  onPhoneInputChange,
  primaryRequestInput,
  onPrimaryRequestInputChange,
  onFilterChange,
  onReset,
  sortValue,
  onSortChange,
  canViewAll = false,
  scope = null,
  viewScope = "mine",
  onToggleScope,
  scopeToggleLabel = "",
  canCreate = false,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  activeFiltersCount = 0,
  searchQuery = "",
  searchModeLabel = "",
  onClearGlobalSearch,
}) {
  const [open, setOpen] = useState(false);

  const handleCodeSubmit = (e) => {
    e.preventDefault();
    onFilterChange("requestId", codeInput.trim());
    setOpen(false);
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    onFilterChange("leadPhone", phoneInput.trim());
    setOpen(false);
  };

  const handlePrimaryRequestSubmit = (e) => {
    e.preventDefault();
    onFilterChange("primaryRequest", primaryRequestInput.trim());
    setOpen(false);
  };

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
              onClick={() => setOpen(true)}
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

        {scope?.canToggleScope && (
          <Button
            fullWidth
            size="small"
            variant={viewScope === "all" ? "contained" : "outlined"}
            color={viewScope === "all" ? "secondary" : "primary"}
            startIcon={
              viewScope === "all" ? (
                <PersonOutlinedIcon />
              ) : (
                <GroupsOutlinedIcon />
              )
            }
            onClick={onToggleScope}
            sx={{ mt: 1 }}
          >
            {scopeToggleLabel}
          </Button>
        )}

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

      <Dialog fullScreen open={open} onClose={() => setOpen(false)}>
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontWeight: 700,
          }}
        >
          فلاتر الطلبات
          <IconButton onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2}>
            <RequestFilterFields
              filters={filters}
              codeInput={codeInput}
              onCodeInputChange={onCodeInputChange}
              onCodeSubmit={handleCodeSubmit}
              phoneInput={phoneInput}
              onPhoneInputChange={onPhoneInputChange}
              onPhoneSubmit={handlePhoneSubmit}
              primaryRequestInput={primaryRequestInput}
              onPrimaryRequestInputChange={onPrimaryRequestInputChange}
              onPrimaryRequestSubmit={handlePrimaryRequestSubmit}
              onFilterChange={onFilterChange}
              sortValue={sortValue}
              onSortChange={onSortChange}
              canViewAll={canViewAll}
              scope={scope}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5, justifyContent: "space-between" }}>
          <Button
            color="inherit"
            startIcon={<ClearAllIcon />}
            onClick={() => {
              onReset();
              setOpen(false);
            }}
          >
            مسح الكل
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              if (codeInput.trim() !== (filters.requestId || "")) {
                onFilterChange("requestId", codeInput.trim());
              }
              if (phoneInput.trim() !== (filters.leadPhone || "")) {
                onFilterChange("leadPhone", phoneInput.trim());
              }
              if (primaryRequestInput.trim() !== (filters.primaryRequest || "")) {
                onFilterChange("primaryRequest", primaryRequestInput.trim());
              }
              setOpen(false);
            }}
          >
            عرض النتائج ({totalCount})
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});

export default RequestsMobileFilters;
