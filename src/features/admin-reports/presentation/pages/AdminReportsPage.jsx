import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useAdminReports } from "../../hooks/useAdminReports";
import DayReportDetailDialog from "../components/DayReportDetailDialog";

const toDateInput = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getDefaultRange = () => {
  const now = new Date();
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  return {
    fromDate: toDateInput(firstOfMonth),
    toDate: toDateInput(now),
  };
};

function MetricCard({ label, value, subtitle, color = "primary.main" }) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: 2.5 }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>
      <Typography variant="h5" fontWeight={800} sx={{ color, my: 0.25 }}>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="text.muted">
          {subtitle}
        </Typography>
      )}
    </Paper>
  );
}

function BreakdownCard({ title, items = [], unit = "" }) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: 2.5 }}
    >
      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
        {title}
      </Typography>
      {items.length === 0 ? (
        <Typography variant="caption" color="text.muted">
          لا توجد بيانات في هذه الفترة
        </Typography>
      ) : (
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
          {items.map((item) => (
            <Chip
              key={item.key}
              size="small"
              variant="outlined"
              label={`${item.label}: ${item.value}${unit}`}
            />
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export default function AdminReportsPage() {
  const { data: lookups } = useLookups();
  const defaultRange = useMemo(() => getDefaultRange(), []);

  const [fromDate, setFromDate] = useState(defaultRange.fromDate);
  const [toDate, setToDate] = useState(defaultRange.toDate);
  const [userId, setUserId] = useState("");
  const [submittedFilters, setSubmittedFilters] = useState(null);
  const [activeDay, setActiveDay] = useState(null);

  const {
    dailyRows,
    employeeSummaries,
    companySummary,
    activityBreakdown,
    createdBreakdowns,
    isPending,
    isFetching,
    error,
    refetch,
  } = useAdminReports({
    fromDate: submittedFilters?.fromDate || "",
    toDate: submittedFilters?.toDate || "",
    userId: submittedFilters?.userId || null,
    enabled: Boolean(submittedFilters),
  });

  const handleGenerateReport = () => {
    if (!fromDate || !toDate) return;
    setSubmittedFilters({
      fromDate,
      toDate,
      userId: userId || null,
    });
  };

  const handleSelectEmployee = (nextUserId) => {
    setUserId(nextUserId);
    if (submittedFilters) {
      setSubmittedFilters((prev) => ({
        ...prev,
        userId: nextUserId || null,
      }));
    }
  };

  const employees = lookups?.employees ?? [];
  const cs = companySummary;
  const activeUserId = submittedFilters?.userId || "";

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      {/* شريط الفلاتر */}
      <Paper
        elevation={0}
        sx={{
          p: 1.75,
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          gap: 1.5,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box
          sx={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, minmax(170px, 240px))",
            },
            gap: 1.25,
          }}
        >
          <TextField
            type="date"
            size="small"
            label="من تاريخ"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type="date"
            size="small"
            label="إلى تاريخ"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            select
            size="small"
            label="الموظف"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          >
            <MenuItem value="">كل الموظفين (تقرير الشركة)</MenuItem>
            {employees.map((emp) => (
              <MenuItem key={emp.id} value={emp.id}>
                {emp.full_name}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Button
            variant="contained"
            startIcon={<AssessmentOutlinedIcon />}
            onClick={handleGenerateReport}
            disabled={!fromDate || !toDate || isFetching}
          >
            {isFetching ? "جاري التحميل..." : "عرض التقرير"}
          </Button>
          {activeUserId && (
            <Button size="small" onClick={() => handleSelectEmployee("")}>
              عرض كل الموظفين
            </Button>
          )}
          {submittedFilters && (
            <Tooltip title="تحديث">
              <span>
                <IconButton
                  size="small"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error">
          {error.message || "تعذر تحميل بيانات التقرير الشامل"}
        </Alert>
      )}

      {!submittedFilters ? (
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
          <AssessmentOutlinedIcon
            sx={{ fontSize: 44, color: "text.muted", mb: 1 }}
          />
          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
            التقرير الشامل لم يُحمّل بعد
          </Typography>
          <Typography variant="body2" color="text.secondary">
            اختر الفترة والموظف ثم اضغط على زر «عرض التقرير» لتحميل البيانات من
            الداتابيز.
          </Typography>
        </Paper>
      ) : isPending ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: 1.5,
          }}
        >
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} variant="rounded" height={92} />
          ))}
        </Box>
      ) : (
        <>
          {/* كروت الملخص */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                md: "repeat(4, 1fr)",
              },
              gap: 1.5,
            }}
          >
            <MetricCard
              label="ساعات نشاط السيستم"
              value={`${cs.totalSysHours} س`}
              subtitle={`متوسط: ${cs.avgSysHoursPerDay} س/يوم (${cs.totalSysDays} يوم نشط)`}
              color="info.main"
            />
            <MetricCard
              label="إجمالي الأكشنز على السيستم"
              value={cs.totalSysActions}
              subtitle={`متوسط الوقت لكل أكشن: ${cs.avgMinutesPerAction} د`}
              color="primary.main"
            />
            <MetricCard
              label="الساعات اليدوية (التقارير)"
              value={`${cs.totalManualHours} س`}
              subtitle={`متوسط: ${cs.avgManualHoursPerDay} س/يوم (${cs.totalManualDays} يوم)`}
              color="secondary.main"
            />
            <MetricCard
              label="البنود اليدوية"
              value={cs.totalManualItems}
              subtitle={`متوسط الوقت لكل بند: ${cs.avgManualMinutesPerItem} د`}
              color="success.main"
            />
          </Box>

          {/* ملخص أعداد أنواع الأكشنز */}
          <Paper
            elevation={0}
            sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 2.5 }}
          >
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}>
              <Typography variant="caption" fontWeight={700} color="text.secondary">
                ملخص الحركات:
              </Typography>
              <Chip size="small" color="success" label={`طلبات جديدة: ${cs.counts.request_created}`} />
              <Chip size="small" color="primary" label={`ملاحظات: ${cs.counts.note_added}`} />
              <Chip size="small" color="info" label={`تغيير مراحل: ${cs.counts.stage_changed}`} />
              <Chip size="small" label={`تعديل تفاصيل: ${cs.counts.request_details_updated}`} />
              <Chip size="small" color="warning" label={`تحويلات: ${cs.counts.requests_transferred}`} />
              <Chip size="small" label={`نسخ: ${cs.counts.requests_cloned}`} />
              <Chip size="small" color="primary" variant="outlined" label={`مكالمات: ${cs.counts.call_clicked}`} />
              <Chip size="small" color="success" variant="outlined" label={`واتساب: ${cs.counts.whatsapp_clicked}`} />
            </Stack>
          </Paper>

          {/* التوزيعات (بدون JOIN) */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
              gap: 1.5,
            }}
          >
            <BreakdownCard
              title="الساعات اليدوية حسب نوع النشاط"
              items={activityBreakdown}
              unit=" س"
            />
            <BreakdownCard
              title="الطلبات الجديدة حسب القسم"
              items={createdBreakdowns.departments}
            />
            <BreakdownCard
              title="الطلبات الجديدة حسب النوع"
              items={createdBreakdowns.requestTypes}
            />
            <BreakdownCard
              title="الطلبات الجديدة حسب الدولة"
              items={createdBreakdowns.countries}
            />
          </Box>

          {createdBreakdowns.governorates.length > 0 && (
            <BreakdownCard
              title="الطلبات الجديدة حسب المحافظة"
              items={createdBreakdowns.governorates}
            />
          )}

          {/* جدول مقارنة الموظفين (عند عرض الشركة ككل) */}
          {!activeUserId && (
            <Paper
              elevation={0}
              sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
            >
              <Box sx={{ p: 1.75 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  مقارنة أداء الموظفين ({employeeSummaries.length})
                </Typography>
              </Box>
              <Divider />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>الموظف</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>أيام نشطة</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>ساعات السيستم</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>متوسط س/يوم</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>الأكشنز</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>متوسط د/أكشن</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>ساعات يدوية</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>متوسط يدوي/يوم</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>طلبات جديدة</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>ملاحظات</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>مراحل</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employeeSummaries.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={11} align="center">
                          لا توجد تقارير في هذه الفترة
                        </TableCell>
                      </TableRow>
                    ) : (
                      employeeSummaries.map((emp) => (
                        <TableRow
                          key={emp.userId}
                          hover
                          sx={{ cursor: "pointer" }}
                          onClick={() => handleSelectEmployee(emp.userId)}
                        >
                          <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                            {emp.employeeName}
                          </TableCell>
                          <TableCell>{emp.activeDays}</TableCell>
                          <TableCell>{emp.totalSysHours} س</TableCell>
                          <TableCell>{emp.avgSysHoursPerDay} س</TableCell>
                          <TableCell>{emp.totalSysActions}</TableCell>
                          <TableCell>{emp.avgMinutesPerAction} د</TableCell>
                          <TableCell>{emp.totalManualHours} س</TableCell>
                          <TableCell>{emp.avgManualHoursPerDay} س</TableCell>
                          <TableCell>{emp.counts.request_created}</TableCell>
                          <TableCell>{emp.counts.note_added}</TableCell>
                          <TableCell>{emp.counts.stage_changed}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {/* جدول تفاصيل الأيام */}
          <Paper
            elevation={0}
            sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
          >
            <Box sx={{ p: 1.75 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                سجل الأيام التفصيلي ({dailyRows.length})
              </Typography>
            </Box>
            <Divider />
            <TableContainer sx={{ maxHeight: 460 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>التاريخ</TableCell>
                    {!activeUserId && <TableCell sx={{ fontWeight: 700 }}>الموظف</TableCell>}
                    <TableCell sx={{ fontWeight: 700 }}>من – إلى (سيستم)</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>ساعات السيستم</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>الأكشنز</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>متوسط د/أكشن</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>الساعات اليدوية</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>عدد البنود</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>
                      التفاصيل
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {dailyRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={activeUserId ? 8 : 9} align="center">
                        لا توجد تقارير في هذه الفترة
                      </TableCell>
                    </TableRow>
                  ) : (
                    dailyRows.map((row) => (
                      <TableRow
                        key={row.id}
                        hover
                        sx={{ cursor: "pointer" }}
                        onClick={() => setActiveDay(row)}
                      >
                        <TableCell sx={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}>
                          {row.reportDate}
                        </TableCell>
                        {!activeUserId && <TableCell>{row.employeeName}</TableCell>}
                        <TableCell sx={{ fontFamily: "Inter, sans-serif" }}>
                          {row.sys.firstAt
                            ? `${row.sys.firstAt} – ${row.sys.lastAt}`
                            : "—"}
                        </TableCell>
                        <TableCell>{row.sys.spanHours} س</TableCell>
                        <TableCell>{row.sys.totalActions}</TableCell>
                        <TableCell>{row.sys.avgMinutesPerAction} د</TableCell>
                        <TableCell>{row.manualHours} س</TableCell>
                        <TableCell>{row.manualItemsCount}</TableCell>
                        <TableCell align="center">
                          <Tooltip title="عرض تفاصيل اليوم">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDay(row);
                              }}
                            >
                              <VisibilityOutlinedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      )}

      <DayReportDetailDialog day={activeDay} onClose={() => setActiveDay(null)} />
    </Stack>
  );
}
