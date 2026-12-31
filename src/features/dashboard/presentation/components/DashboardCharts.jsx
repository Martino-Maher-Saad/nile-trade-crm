import { memo } from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

const CHART_COLORS = [
  "#0068A8", // Nile Trade primary blue
  "#5C8D2E", // Nile Trade leaf green
  "#1B9ED4", // Accent cyan
  "#D97706", // Amber
  "#7C3AED", // Violet
  "#DC2626", // Red
  "#0F766E", // Teal
  "#64748B", // Slate
];

const getStageColor = (code, idx) => {
  if (code === "won") return "#5C8D2E";
  if (code === "lost") return "#DC2626";
  if (code === "postponed") return "#D97706";
  if (code === "no_answer") return "#64748B";
  return ["#0068A8", "#1B9ED4", "#0284C7", "#0F766E", "#4F46E5"][idx % 5];
};

function CustomTooltipBox({ active, payload, label, unit = "" }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <Paper
      elevation={3}
      dir="rtl"
      style={{ direction: "rtl", textAlign: "right" }}
      sx={{
        px: 1.5,
        py: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
        minWidth: 140,
      }}
    >
      {label && (
        <Typography variant="caption" fontWeight={800} display="block" sx={{ mb: 0.5 }}>
          {label}
        </Typography>
      )}
      <Stack spacing={0.35}>
        {payload.map((entry, i) => (
          <Stack
            key={`${entry.name}-${i}`}
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  bgcolor: entry.color || entry.payload?.fill || "#0068A8",
                  flexShrink: 0,
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {entry.name}:
              </Typography>
            </Stack>
            <Typography variant="caption" fontWeight={800} color="text.primary">
              {entry.value}
              {unit}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

export const StagesBarChartCard = memo(function StagesBarChartCard({
  stageRows = [],
  total = 0,
}) {
  const data = stageRows.map((st, idx) => ({
    name: st.name,
    العدد: st.total,
    متأخر: st.overdue,
    sharePct: st.sharePct,
    fill: getStageColor(st.code, idx),
  }));

  const chartHeight = Math.max(250, data.length * 42);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between", mb: 1.5 }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={800}>
            توزيع الطلبات حسب المراحل
          </Typography>
          <Typography variant="caption" color="text.secondary">
            العدد الإجمالي لكل مرحلة مع إظهار المتأخر
          </Typography>
        </Box>
        <Chip size="small" color="primary" variant="outlined" label={`الإجمالي: ${total}`} />
      </Stack>

      {total === 0 ? (
        <Box
          sx={{
            flex: 1,
            minHeight: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            لا توجد طلبات لعرضها في هذه الفترة
          </Typography>
        </Box>
      ) : (
        <Box dir="ltr" style={{ direction: "ltr" }} sx={{ width: "100%", height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fontSize: 12, fontWeight: 600, fill: "#0F172A" }}
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip
                cursor={{ fill: "rgba(0, 104, 168, 0.06)" }}
                content={<CustomTooltipBox />}
              />
              <Bar dataKey="العدد" radius={[0, 6, 6, 0]} maxBarSize={26}>
                {data.map((entry, idx) => (
                  <Cell key={`stage-${idx}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
});

export const SourcesDonutCard = memo(function SourcesDonutCard({
  sourceRows = [],
  total = 0,
  activeSourceId = "",
  onSelectSource,
}) {
  const nonZero = sourceRows.filter((s) => s.total > 0);
  const data = nonZero.map((s, idx) => ({
    key: s.key,
    name: s.label,
    value: s.total,
    fill: CHART_COLORS[idx % CHART_COLORS.length],
  }));

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ mb: 1 }}>
        <Typography variant="subtitle1" fontWeight={800}>
          حصة كل مصدر
        </Typography>
        <Typography variant="caption" color="text.secondary">
          اضغط على أي جزء أو مصدر للفلترة الفورية
        </Typography>
      </Box>

      {data.length === 0 ? (
        <Box
          sx={{
            flex: 1,
            minHeight: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            لا توجد مصادر مسجلة
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.25} sx={{ flex: 1, justifyContent: "space-between" }}>
          <Box
            dir="ltr"
            style={{ direction: "ltr" }}
            sx={{ position: "relative", width: "100%", height: 220 }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="86%"
                  paddingAngle={3}
                  onClick={(entry) => {
                    if (!entry?.key) return;
                    const next =
                      String(activeSourceId) === String(entry.key) ? "" : entry.key;
                    onSelectSource?.(next);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {data.map((entry) => {
                    const isDimmed =
                      activeSourceId && String(activeSourceId) !== String(entry.key);
                    return (
                      <Cell
                        key={entry.key}
                        fill={entry.fill}
                        fillOpacity={isDimmed ? 0.35 : 1}
                        stroke="#FFFFFF"
                        strokeWidth={2}
                      />
                    );
                  })}
                </Pie>
                <RechartsTooltip content={<CustomTooltipBox />} />
              </PieChart>
            </ResponsiveContainer>

            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <Typography variant="h5" fontWeight={800} color="text.primary">
                {total}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                إجمالي الطلبات
              </Typography>
            </Box>
          </Box>

          <Stack spacing={0.65}>
            {data.map((item) => {
              const share = total > 0 ? Math.round((item.value / total) * 100) : 0;
              const isSelected = String(activeSourceId) === String(item.key);
              return (
                <Stack
                  key={item.key}
                  direction="row"
                  onClick={() => onSelectSource?.(isSelected ? "" : item.key)}
                  sx={{
                    px: 1,
                    py: 0.5,
                    borderRadius: 1.5,
                    cursor: "pointer",
                    alignItems: "center",
                    justifyContent: "space-between",
                    bgcolor: isSelected ? "primary.light" : "transparent",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: item.fill,
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="body2" fontWeight={isSelected ? 800 : 600}>
                      {item.name}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" fontWeight={800}>
                    {item.value}{" "}
                    <Box component="span" color="text.secondary" fontWeight={600}>
                      ({share}%)
                    </Box>
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Stack>
      )}
    </Paper>
  );
});

export const SourcesOutcomeBarCard = memo(function SourcesOutcomeBarCard({
  sourceRows = [],
}) {
  const data = sourceRows.map((s) => ({
    name: s.label,
    مفتوحة: s.open,
    "تم التعاقد": s.won,
    "لم يتم": s.lost,
    متأخر: s.overdue,
  }));

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        height: "100%",
      }}
    >
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="subtitle1" fontWeight={800}>
          أداء المصادر (مفتوح / تعاقد / مرفوض / متأخر)
        </Typography>
        <Typography variant="caption" color="text.secondary">
          مقارنة سريعة لجودة كل مصدر
        </Typography>
      </Box>

      {data.length === 0 ? (
        <Box
          sx={{
            height: 250,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            لا توجد بيانات مقارنة
          </Typography>
        </Box>
      ) : (
        <Box dir="ltr" style={{ direction: "ltr" }} sx={{ width: "100%", height: 270 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fontWeight: 600, fill: "#0F172A" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip
                cursor={{ fill: "rgba(0, 104, 168, 0.05)" }}
                content={<CustomTooltipBox />}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Bar dataKey="مفتوحة" fill="#0068A8" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="تم التعاقد" fill="#5C8D2E" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="لم يتم" fill="#DC2626" radius={[4, 4, 0, 0]} maxBarSize={22} />
              <Bar dataKey="متأخر" fill="#D97706" radius={[4, 4, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
});

export const DailyHoursTrendCard = memo(function DailyHoursTrendCard({
  dailyTrendRows = [],
  showHoursNote = false,
}) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={800}>
            مؤشر النشاط اليومي (ساعات السيستم vs اليدوي)
          </Typography>
          <Typography variant="caption" color="text.secondary">
            يتتبع وتيرة العمل اليومية خلال الفترة المختارة
          </Typography>
        </Box>
        {showHoursNote && (
          <Chip
            size="small"
            color="warning"
            variant="outlined"
            label="تشمل كل الأقسام والمصادر"
          />
        )}
      </Stack>

      {dailyTrendRows.length === 0 ? (
        <Box
          sx={{
            height: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            لا توجد ساعات عمل مسجلة خلال الفترة
          </Typography>
        </Box>
      ) : (
        <Box dir="ltr" style={{ direction: "ltr" }} sx={{ width: "100%", height: 250 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={dailyTrendRows}
              margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
            >
              <defs>
                <linearGradient id="sysHoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0068A8" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0068A8" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="manHoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#5C8D2E" stopOpacity={0.26} />
                  <stop offset="95%" stopColor="#5C8D2E" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="shortDate"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <RechartsTooltip content={<CustomTooltipBox unit=" س" />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Area
                type="monotone"
                dataKey="sysHours"
                name="ساعات السيستم"
                stroke="#0068A8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#sysHoursGrad)"
              />
              <Area
                type="monotone"
                dataKey="manualHours"
                name="الساعات اليدوية"
                stroke="#5C8D2E"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#manHoursGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
});

export const ActivityDonutCard = memo(function ActivityDonutCard({
  activityRows = [],
  totalManualHours = 0,
  actionCounts = {},
}) {
  const data = activityRows.map((a, idx) => ({
    name: a.label,
    value: a.hours,
    fill: CHART_COLORS[idx % CHART_COLORS.length],
  }));

  const actionItems = [
    { label: "طلبات جديدة", value: actionCounts.request_created || 0, color: "#5C8D2E", bg: "#EDF5E5" },
    { label: "ملاحظات", value: actionCounts.note_added || 0, color: "#0068A8", bg: "#E6F2FA" },
    { label: "تغيير مراحل", value: actionCounts.stage_changed || 0, color: "#1B9ED4", bg: "#E0F2FE" },
    { label: "تعديل تفاصيل", value: actionCounts.request_details_updated || 0, color: "#475569", bg: "#F1F5F9" },
    { label: "تحويلات", value: actionCounts.requests_transferred || 0, color: "#D97706", bg: "#FEF3C7" },
    { label: "نسخ", value: actionCounts.requests_cloned || 0, color: "#7C3AED", bg: "#F3E8FF" },
    { label: "مكالمات", value: actionCounts.call_clicked || 0, color: "#0068A8", bg: "#E6F2FA" },
    { label: "واتساب", value: actionCounts.whatsapp_clicked || 0, color: "#16A34A", bg: "#DCFCE7" },
    { label: "تعيين تذكير", value: actionCounts.reminder_set || 0, color: "#D97706", bg: "#FEF3C7" },
    { label: "تذكير مُسند", value: actionCounts.reminder_assigned || 0, color: "#0284C7", bg: "#E0F2FE" },
    { label: "إنهاء تذكير", value: actionCounts.reminder_cleared || 0, color: "#64748B", bg: "#F1F5F9" },
    { label: "استيراد إكسيل", value: actionCounts.excel_imported || 0, color: "#0F766E", bg: "#CCFBF1" },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Box>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={800}>
              الساعات اليدوية حسب النشاط
            </Typography>
            <Typography variant="caption" color="text.secondary">
              توزيع المجهود اليدوي المسجل
            </Typography>
          </Box>
          <Chip size="small" color="secondary" variant="outlined" label={`${totalManualHours} س`} />
        </Stack>

        {data.length === 0 ? (
          <Box
            sx={{
              height: 150,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              لا توجد ساعات يدوية مسجلة في هذه الفترة
            </Typography>
          </Box>
        ) : (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: "center" }}>
            <Box
              dir="ltr"
              style={{ direction: "ltr" }}
              sx={{ width: 150, height: 150, flexShrink: 0 }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="54%"
                    outerRadius="86%"
                    paddingAngle={2}
                  >
                    {data.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} stroke="#FFFFFF" strokeWidth={2} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<CustomTooltipBox unit=" س" />} />
                </PieChart>
              </ResponsiveContainer>
            </Box>

            <Stack spacing={0.6} sx={{ flex: 1, width: "100%" }}>
              {data.slice(0, 6).map((item, idx) => {
                const share =
                  totalManualHours > 0
                    ? Math.round((item.value / totalManualHours) * 100)
                    : 0;
                return (
                  <Stack
                    key={idx}
                    direction="row"
                    sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
                  >
                    <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 9,
                          height: 9,
                          borderRadius: "50%",
                          bgcolor: item.fill,
                          flexShrink: 0,
                        }}
                      />
                      <Typography variant="caption" fontWeight={600} noWrap>
                        {item.name}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" fontWeight={800} sx={{ flexShrink: 0 }}>
                      {item.value} س ({share}%)
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Stack>
        )}
      </Box>

      <Box>
        <Typography variant="caption" fontWeight={800} color="text.secondary" display="block" sx={{ mb: 0.75 }}>
          ملخص حركات السيستم
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "repeat(3, 1fr)", sm: "repeat(4, 1fr)" },
            gap: 0.75,
          }}
        >
          {actionItems.map((act) => (
            <Box
              key={act.label}
              sx={{
                p: 0.85,
                borderRadius: 2,
                bgcolor: act.bg,
                textAlign: "center",
              }}
            >
              <Typography
                variant="subtitle2"
                fontWeight={800}
                sx={{ color: act.color, lineHeight: 1.2 }}
              >
                {act.value}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontSize: "0.68rem",
                  color: "text.secondary",
                  fontWeight: 600,
                  display: "block",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {act.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
});
