import { memo, useState } from "react";
import {
  Button,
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
import OrganizationFilterFields from "./OrganizationFilterFields";

const OrganizationsMobileFilters = memo(function OrganizationsMobileFilters({
  filters,
  nameInput,
  onNameInputChange,
  onFilterChange,
  onReset,
  onOpenAdd,
  onRefresh,
  isFetching = false,
  totalCount = 0,
  activeFiltersCount = 0,
}) {
  const [open, setOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange("query", nameInput.trim());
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

            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onOpenAdd}
            >
              مؤسسة جديدة
            </Button>
          </Stack>
        </Stack>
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
          فلاتر المؤسسات
          <IconButton onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2}>
            <OrganizationFilterFields
              filters={filters}
              nameInput={nameInput}
              onNameInputChange={onNameInputChange}
              onSearchSubmit={handleSearchSubmit}
              onFilterChange={onFilterChange}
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
              if (nameInput.trim() !== (filters.query || "")) {
                onFilterChange("query", nameInput.trim());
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

export default OrganizationsMobileFilters;
