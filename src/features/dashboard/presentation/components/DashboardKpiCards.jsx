import { memo } from "react";
import {
  Box,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

export const KpiCard = memo(function KpiCard({
  label,
  value,
  sub,
  icon = null,
  accentColor = "#0068A8",
  iconBg = "#E6F2FA",
  progress = null,
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 1.75 },
        border: 1,
        borderColor: "divider",
        borderTop: 3,
        borderTopColor: accentColor,
        borderRadius: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 0.75,
        transition: "transform 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          boxShadow: "0 6px 18px rgba(15, 23, 42, 0.06)",
          transform: "translateY(-1px)",
        },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}
      >
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {label}
        </Typography>
        {icon && (
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              bgcolor: iconBg,
              color: accentColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        )}
      </Stack>

      <Typography
        variant="h4"
        fontWeight={800}
        sx={{
          color: accentColor,
          lineHeight: 1.15,
          fontSize: { xs: "1.35rem", sm: "1.6rem" },
        }}
      >
        {value}
      </Typography>

      {typeof progress === "number" && (
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, progress))}
          sx={{
            height: 6,
            borderRadius: 99,
            bgcolor: "action.hover",
            "& .MuiLinearProgress-bar": {
              bgcolor: accentColor,
              borderRadius: 99,
            },
          }}
        />
      )}

      {sub && (
        <Typography variant="caption" color="text.secondary" display="block">
          {sub}
        </Typography>
      )}
    </Paper>
  );
});

export const WorkStatTile = memo(function WorkStatTile({
  label,
  value,
  sub,
  icon = null,
  color = "#0068A8",
  bg = "#E6F2FA",
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.35, sm: 1.6 },
        border: 1,
        borderColor: "divider",
        borderRadius: 2.5,
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        height: "100%",
      }}
    >
      {icon && (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2.5,
            bgcolor: bg,
            color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap display="block">
          {label}
        </Typography>
        <Typography variant="h6" fontWeight={800} sx={{ color: "text.primary", lineHeight: 1.2 }}>
          {value}
        </Typography>
        {sub && (
          <Typography variant="caption" color="text.secondary" display="block">
            {sub}
          </Typography>
        )}
      </Box>
    </Paper>
  );
});

function InlineRateBar({ value = 0 }) {
  const num = Number(value) || 0;
  const barColor = num >= 20 ? "#5C8D2E" : num >= 10 ? "#1B9ED4" : "#94A3B8";
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", justifyContent: "center" }}>
      <Box sx={{ width: 44, display: { xs: "none", sm: "block" } }}>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, num)}
          sx={{
            height: 6,
            borderRadius: 99,
            bgcolor: "action.hover",
            "& .MuiLinearProgress-bar": { bgcolor: barColor, borderRadius: 99 },
          }}
        />
      </Box>
      <Typography variant="caption" fontWeight={800} sx={{ color: barColor, minWidth: 34 }}>
        {num}%
      </Typography>
    </Stack>
  );
}

export const SourcesMatrixTable = memo(function SourcesMatrixTable({
  sourceRows = [],
  stages = [],
  activeSourceId = "",
  onSelectSource,
}) {
  return (
    <Paper
      elevation={0}
      sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
          bgcolor: "background.subtle",
        }}
      >
        <Typography variant="subtitle1" fontWeight={800}>
          تفصيل المصادر × المراحل × المتأخر
        </Typography>
        <Chip size="small" variant="outlined" label="اضغط على أي مصدر للفلترة" />
      </Box>
      <Divider />
      <TableContainer>
        <Table size="small" sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "background.subtle", fontWeight: 700, whiteSpace: "nowrap" } }}>
              <TableCell>المصدر</TableCell>
              <TableCell align="center">الإجمالي</TableCell>
              {stages.map((st) => (
                <TableCell key={st.id} align="center">
                  {st.name_ar}
                </TableCell>
              ))}
              <TableCell align="center">نسبة التقفيل</TableCell>
              <TableCell align="center" sx={{ color: "error.main" }}>متأخر (+2)</TableCell>
              <TableCell align="center" sx={{ color: "warning.dark" }}>تذكيرات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sourceRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={stages.length + 5} align="center" sx={{ py: 3 }}>
                  لا توجد بيانات مطابقة في هذه الفترة
                </TableCell>
              </TableRow>
            ) : (
              sourceRows.map((row) => {
                const isSelected = String(activeSourceId) === String(row.key);
                return (
                  <TableRow
                    key={row.key}
                    hover
                    selected={isSelected}
                    onClick={() => onSelectSource?.(isSelected ? "" : row.key)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell sx={{ fontWeight: 800, color: "primary.main", whiteSpace: "nowrap" }}>
                      {row.label}
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        size="small"
                        label={row.total}
                        sx={{ fontWeight: 800, bgcolor: "primary.light", color: "primary.dark", height: 22 }}
                      />
                    </TableCell>
                    {stages.map((st) => {
                      const val = row.byStage[st.id] || 0;
                      return (
                        <TableCell
                          key={st.id}
                          align="center"
                          sx={{
                            color: val > 0 ? "text.primary" : "text.disabled",
                            fontWeight: val > 0 ? 700 : 400,
                          }}
                        >
                          {val}
                        </TableCell>
                      );
                    })}
                    <TableCell align="center">
                      <InlineRateBar value={row.closeRateTotal} />
                    </TableCell>
                    <TableCell align="center">
                      {row.overdue > 0 ? (
                        <Chip size="small" color="error" label={row.overdue} sx={{ height: 22, fontWeight: 800 }} />
                      ) : (
                        <Typography variant="caption" color="text.disabled">0</Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {row.remOpen > 0 ? (
                        <Chip
                          size="small"
                          color={row.remOverdue > 0 ? "error" : "warning"}
                          variant="outlined"
                          label={
                            row.remOverdue > 0
                              ? `${row.remOpen} (${row.remOverdue} متأخر)`
                              : row.remOpen
                          }
                          sx={{ height: 22, fontWeight: 700 }}
                        />
                      ) : (
                        <Typography variant="caption" color="text.disabled">0</Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
});

export const DepartmentsComparisonTable = memo(function DepartmentsComparisonTable({
  departmentRows = [],
  activeDepartmentId = "",
  onSelectDepartment,
}) {
  return (
    <Paper
      elevation={0}
      sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
    >
      <Box sx={{ px: 2, py: 1.5, bgcolor: "background.subtle" }}>
        <Typography variant="subtitle1" fontWeight={800}>
          مقارنة الأقسام ({departmentRows.length})
        </Typography>
      </Box>
      <Divider />
      <TableContainer>
        <Table size="small" sx={{ minWidth: 600 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "background.subtle", fontWeight: 700 } }}>
              <TableCell>القسم</TableCell>
              <TableCell align="center">الطلبات</TableCell>
              <TableCell align="center">تم التعاقد</TableCell>
              <TableCell align="center">لم يتم</TableCell>
              <TableCell align="center">نسبة التقفيل</TableCell>
              <TableCell align="center" sx={{ color: "error.main" }}>متأخر</TableCell>
              <TableCell align="center">تذكيرات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departmentRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  لا توجد بيانات أقسام
                </TableCell>
              </TableRow>
            ) : (
              departmentRows.map((d) => {
                const isSelected = String(activeDepartmentId) === String(d.key);
                return (
                  <TableRow
                    key={d.key}
                    hover
                    selected={isSelected}
                    onClick={() => onSelectDepartment?.(isSelected ? "" : d.key)}
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                      {d.label}
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{d.total}</TableCell>
                    <TableCell align="center" sx={{ color: "secondary.dark", fontWeight: 700 }}>{d.won}</TableCell>
                    <TableCell align="center" sx={{ color: "error.main" }}>{d.lost}</TableCell>
                    <TableCell align="center">
                      <InlineRateBar value={d.closeRateTotal} />
                    </TableCell>
                    <TableCell align="center">
                      {d.overdue > 0 ? (
                        <Chip size="small" color="error" label={d.overdue} sx={{ height: 22, fontWeight: 800 }} />
                      ) : (
                        <Typography variant="caption" color="text.disabled">0</Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">{d.remOpen}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
});

export const EmployeesComparisonTable = memo(function EmployeesComparisonTable({
  employeeRows = [],
  activeEmployeeId = "",
  onSelectEmployee,
  showHoursNote = false,
}) {
  return (
    <Paper
      elevation={0}
      sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
    >
      <Box
        sx={{
          px: 2,
          py: 1.5,
          bgcolor: "background.subtle",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography variant="subtitle1" fontWeight={800}>
          مقارنة أداء الموظفين ({employeeRows.length})
        </Typography>
        {showHoursNote && (
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label="ساعات العمل تشمل كل أقسام ومصادر الموظف"
          />
        )}
      </Box>
      <Divider />
      <TableContainer sx={{ maxHeight: 460 }}>
        <Table size="small" stickyHeader sx={{ minWidth: 880 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "background.subtle", fontWeight: 700, whiteSpace: "nowrap" } }}>
              <TableCell>الموظف</TableCell>
              <TableCell align="center">الطلبات</TableCell>
              <TableCell align="center">تم التعاقد</TableCell>
              <TableCell align="center">لم يتم</TableCell>
              <TableCell align="center">نسبة التقفيل</TableCell>
              <TableCell align="center" sx={{ color: "error.main" }}>متأخر</TableCell>
              <TableCell align="center">تذكيرات</TableCell>
              <TableCell align="center">ساعات السيستم</TableCell>
              <TableCell align="center">متوسط س/يوم</TableCell>
              <TableCell align="center">الحركات</TableCell>
              <TableCell align="center">د/حركة</TableCell>
              <TableCell align="center">يدوي (س)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employeeRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} align="center" sx={{ py: 3 }}>
                  لا توجد بيانات موظفين في هذه الفترة
                </TableCell>
              </TableRow>
            ) : (
              employeeRows.map((emp) => {
                const isSelected = activeEmployeeId === emp.userId;
                return (
                  <TableRow
                    key={emp.userId}
                    hover
                    selected={isSelected}
                    onClick={() => {
                      if (emp.userId === "__unassigned__") return;
                      onSelectEmployee?.(isSelected ? "" : emp.userId);
                    }}
                    sx={{
                      cursor: emp.userId === "__unassigned__" ? "default" : "pointer",
                    }}
                  >
                    <TableCell
                      sx={{
                        fontWeight: 700,
                        color:
                          emp.userId === "__unassigned__"
                            ? "text.secondary"
                            : "primary.main",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Box
                        component="span"
                        dir="ltr"
                        style={{ direction: "ltr", textAlign: "left" }}
                      >
                        {emp.employeeName}
                      </Box>
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 800 }}>{emp.total}</TableCell>
                    <TableCell align="center" sx={{ color: "secondary.dark", fontWeight: 700 }}>{emp.won}</TableCell>
                    <TableCell align="center" sx={{ color: "error.main" }}>{emp.lost}</TableCell>
                    <TableCell align="center">
                      <InlineRateBar value={emp.closeRateTotal} />
                    </TableCell>
                    <TableCell align="center">
                      {emp.overdue > 0 ? (
                        <Chip size="small" color="error" label={emp.overdue} sx={{ height: 22, fontWeight: 800 }} />
                      ) : (
                        <Typography variant="caption" color="text.disabled">0</Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">{emp.remOpen}</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>{emp.totalSysHours} س</TableCell>
                    <TableCell align="center">{emp.avgSysHoursPerDay} س</TableCell>
                    <TableCell align="center">{emp.totalSysActions}</TableCell>
                    <TableCell align="center">
                      {emp.avgMinutesPerAction > 0 ? `${emp.avgMinutesPerAction} د` : "—"}
                    </TableCell>
                    <TableCell align="center">{emp.totalManualHours} س</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
});
