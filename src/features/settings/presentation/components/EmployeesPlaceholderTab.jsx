import { memo } from "react";
import { Paper, Typography } from "@mui/material";

const EmployeesPlaceholderTab = memo(function EmployeesPlaceholderTab() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 5,
        textAlign: "center",
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
      }}
    >
      <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
        إدارة الحسابات والموظفين
      </Typography>
      <Typography variant="body2" color="text.secondary">
        سيتم بناء هذه الصفحة لاحقاً.
      </Typography>
    </Paper>
  );
});

export default EmployeesPlaceholderTab;
