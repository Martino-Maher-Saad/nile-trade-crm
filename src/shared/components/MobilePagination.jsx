import { memo } from "react";
import { Button, MenuItem, Paper, Stack, TextField, Typography } from "@mui/material";

const DEFAULT_PAGE_SIZES = [10, 25, 50, 100];

const MobilePagination = memo(function MobilePagination({
  page,
  pageSize,
  totalCount,
  loading = false,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
}) {
  if (totalCount === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  return (
    <Paper
      elevation={0}
      sx={{
        px: 1.5,
        py: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 2.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
        <Button
          size="small"
          disabled={page === 0 || loading}
          onClick={() => onPageChange(Math.max(0, page - 1))}
        >
          السابق
        </Button>

        <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ px: 0.5 }}>
          {page + 1} / {totalPages}
        </Typography>

        <Button
          size="small"
          disabled={page + 1 >= totalPages || loading}
          onClick={() => onPageChange(page + 1)}
        >
          التالي
        </Button>
      </Stack>

      {onPageSizeChange && (
        <TextField
          select
          size="small"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          sx={{ minWidth: 92 }}
        >
          {pageSizeOptions.map((size) => (
            <MenuItem key={size} value={size}>
              {size} / صفحة
            </MenuItem>
          ))}
        </TextField>
      )}
    </Paper>
  );
});

export default MobilePagination;
