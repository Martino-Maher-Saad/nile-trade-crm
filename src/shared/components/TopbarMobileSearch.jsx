import { memo } from "react";
import { Box, Button, IconButton, MenuItem, TextField } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const TopbarMobileSearch = memo(function TopbarMobileSearch({
  searchMode,
  onSearchModeChange,
  searchText,
  onSearchTextChange,
  onSubmit,
  onClear,
}) {
  return (
    <Box
      component="form"
      onSubmit={onSubmit}
      sx={{
        px: 1.5,
        pb: 1.25,
        display: "flex",
        alignItems: "center",
        gap: 0.75,
      }}
    >
      <TextField
        select
        size="small"
        value={searchMode}
        onChange={(e) => onSearchModeChange(e.target.value)}
        sx={{ width: 100, flexShrink: 0 }}
      >
        <MenuItem value="phone">رقم</MenuItem>
        <MenuItem value="leadName">عميل</MenuItem>
        <MenuItem value="orgName">مؤسسة</MenuItem>
      </TextField>

      <TextField
        fullWidth
        size="small"
        placeholder="بحث عام في الشركة..."
        value={searchText}
        onChange={(e) => onSearchTextChange(e.target.value)}
        slotProps={{
          htmlInput: { inputMode: searchMode === "phone" ? "numeric" : "text" },
          input: {
            endAdornment: searchText ? (
              <IconButton size="small" onClick={onClear}>
                <CloseIcon fontSize="small" />
              </IconButton>
            ) : null,
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        size="small"
        sx={{ height: 40, px: 2, flexShrink: 0 }}
      >
        بحث
      </Button>
    </Box>
  );
});

export default TopbarMobileSearch;
