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
import RefreshIcon from "@mui/icons-material/Refresh";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import CloseIcon from "@mui/icons-material/Close";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";

const TasksMobileFilters = memo(function TasksMobileFilters({
  title = "فلاتر المهام",
  activeFiltersCount = 0,
  totalCount = 0,
  isFetching = false,
  onRefresh,
  onReset,
  onApply,
  canToggleScope = false,
  viewScope = "mine",
  scopeToggleLabel = "",
  onToggleScope,
  children,
}) {
  const [open, setOpen] = useState(false);

  const handleCloseAndApply = () => {
    onApply?.();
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

          <IconButton
            size="small"
            onClick={onRefresh}
            disabled={isFetching}
            sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Stack>

        {canToggleScope && (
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
          {title}
          <IconButton onClick={() => setOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2}>{children}</Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5, justifyContent: "space-between" }}>
          <Button
            color="inherit"
            startIcon={<ClearAllIcon />}
            onClick={() => {
              onReset?.();
              setOpen(false);
            }}
          >
            مسح الكل
          </Button>
          <Button variant="contained" onClick={handleCloseAndApply}>
            عرض النتائج ({totalCount})
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});

export default TasksMobileFilters;
