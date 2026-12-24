import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import PendingOutlinedIcon from "@mui/icons-material/PendingOutlined";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useIsMobile } from "../../../../shared/hooks/useIsMobile";
import {
  OYA_RESULTS,
  getOyaProductLabel,
  getOyaResultMeta,
} from "../../constants/oyaOptions";
import { useOyaLeads } from "../../hooks/useOyaLeads";
import OyaLeadDrawer from "../components/OyaLeadDrawer";

const PAGE_SIZE = 25;

const formatShortDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

function ConversionChip({ requestId }) {
  if (requestId) {
    return (
      <Chip
        size="small"
        color="success"
        variant="outlined"
        icon={<CheckCircleOutlinedIcon />}
        label={`محوّل (#${requestId})`}
      />
    );
  }
  return (
    <Chip
      size="small"
      color="warning"
      variant="outlined"
      icon={<PendingOutlinedIcon />}
      label="لم يُحوَّل بعد"
    />
  );
}

export default function OyaLeadsPage() {
  const { data: lookups } = useLookups();
  const isMobile = useIsMobile();

  const [tab, setTab] = useState("all");
  const [resultFilter, setResultFilter] = useState("all");
  const [dateField, setDateField] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  const filters = useMemo(
    () => ({
      tab,
      resultFilter,
      dateField,
      sortDir,
      dateFrom,
      dateTo,
      page,
      pageSize: PAGE_SIZE,
    }),
    [tab, resultFilter, dateField, sortDir, dateFrom, dateTo, page],
  );

  const { data, isPending, isFetching, error, refetch } = useOyaLeads(filters);

  const leads = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;

  const employeeMap = useMemo(
    () => new Map((lookups?.employees ?? []).map((e) => [e.id, e.full_name])),
    [lookups?.employees],
  );

  const selectedLead = useMemo(
    () => leads.find((l) => l.external_id === selectedId) || null,
    [leads, selectedId],
  );

  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(0);
  };

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      {/* Tabs + Toolbar */}
      <Paper
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box sx={{ px: 2, pt: 1, borderBottom: 1, borderColor: "divider" }}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Tabs
              value={tab}
              onChange={(_, val) => resetPage(setTab)(val)}
              variant="scrollable"
              scrollButtons="auto"
              sx={{ minHeight: 42 }}
            >
              <Tab value="all" label="الكل" sx={{ minHeight: 42, fontWeight: 600 }} />
              <Tab
                value="unclaimed"
                label="غير مستلم"
                sx={{ minHeight: 42, fontWeight: 600 }}
              />
              <Tab
                value="claimed_not_converted"
                label="مستلم ولم يُحوَّل"
                sx={{ minHeight: 42, fontWeight: 600 }}
              />
              <Tab
                value="converted"
                label="تم التحويل لطلب"
                sx={{ minHeight: 42, fontWeight: 600 }}
              />
            </Tabs>

            <Stack direction="row" spacing={1} sx={{ alignItems: "center", pb: 0.5 }}>
              <Chip size="small" label={`الإجمالي: ${totalCount}`} />
              <Tooltip title="تحديث من السيرفر">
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
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ p: 1.5 }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}
          >
            <TextField
              select
              size="small"
              label="ترتيب وفلتر حسب"
              value={dateField}
              onChange={(e) => resetPage(setDateField)(e.target.value)}
              sx={{ minWidth: 155 }}
            >
              <MenuItem value="created_at">تاريخ القدوم</MenuItem>
              <MenuItem value="updated_at">تاريخ آخر تحديث</MenuItem>
            </TextField>

            <TextField
              select
              size="small"
              label="الترتيب"
              value={sortDir}
              onChange={(e) => resetPage(setSortDir)(e.target.value)}
              sx={{ minWidth: 120 }}
            >
              <MenuItem value="desc">الأحدث أولاً</MenuItem>
              <MenuItem value="asc">الأقدم أولاً</MenuItem>
            </TextField>

            <TextField
              type="date"
              size="small"
              label="من تاريخ"
              value={dateFrom}
              onChange={(e) => resetPage(setDateFrom)(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 150 }}
            />

            <TextField
              type="date"
              size="small"
              label="إلى تاريخ"
              value={dateTo}
              onChange={(e) => resetPage(setDateTo)(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ minWidth: 150 }}
            />

            <TextField
              select
              size="small"
              label="النتيجة"
              value={resultFilter}
              onChange={(e) => resetPage(setResultFilter)(e.target.value)}
              sx={{ minWidth: 135 }}
            >
              <MenuItem value="all">الكل</MenuItem>
              <MenuItem value="unset">غير محدد</MenuItem>
              {OYA_RESULTS.map((r) => (
                <MenuItem key={r.code} value={r.code}>
                  {r.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error">
          {error.message || "تعذر تحميل عملاء OYA"}
        </Alert>
      )}

      {isPending ? (
        <Stack spacing={1.5}>
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} variant="rounded" height={72} />
          ))}
        </Stack>
      ) : leads.length === 0 ? (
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
          <Typography variant="body1" color="text.secondary">
            لا يوجد عملاء OYA مطابقون للفلتر الحالي.
          </Typography>
        </Paper>
      ) : isMobile ? (
        <Stack spacing={1.5}>
          {leads.map((lead) => {
            const res = getOyaResultMeta(lead.result);
            return (
              <Card
                key={lead.external_id}
                elevation={0}
                onClick={() => setSelectedId(lead.external_id)}
                sx={{
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 2.5,
                  cursor: "pointer",
                }}
              >
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Stack spacing={1}>
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={700} noWrap>
                        {lead.organization?.name || "—"}
                      </Typography>
                      <Chip
                        size="small"
                        color={lead.score >= 75 ? "success" : "primary"}
                        label={lead.score}
                      />
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{ flexWrap: "wrap", gap: 0.5 }}
                    >
                      <Chip
                        size="small"
                        label={lead.external_id}
                        variant="outlined"
                      />
                      <Chip size="small" color={res.color} label={res.label} />
                      <ConversionChip requestId={lead.converted_request_id} />
                    </Stack>

                    {lead.products?.length > 0 && (
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {lead.products.map(getOyaProductLabel).join("، ")}
                      </Typography>
                    )}

                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        dir="ltr"
                      >
                        {lead.phone}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatShortDate(lead[dateField])}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}

          <TablePagination
            component={Paper}
            elevation={0}
            count={totalCount}
            page={page}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} من ${count}`
            }
            sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
          />
        </Stack>
      ) : (
        <Paper
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>الكود</TableCell>
                  <TableCell>الشركة</TableCell>
                  <TableCell>التقييم</TableCell>
                  <TableCell>المنتجات</TableCell>
                  <TableCell>التحويل لطلب</TableCell>
                  <TableCell>النتيجة</TableCell>
                  <TableCell>المستلم</TableCell>
                  <TableCell>
                    {dateField === "updated_at" ? "آخر تحديث" : "تاريخ القدوم"}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.map((lead) => {
                  const res = getOyaResultMeta(lead.result);
                  return (
                    <TableRow
                      key={lead.external_id}
                      hover
                      onClick={() => setSelectedId(lead.external_id)}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          sx={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {lead.external_id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {lead.organization?.name || "—"}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          dir="ltr"
                        >
                          {lead.phone}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={lead.score >= 75 ? "success" : "primary"}
                          label={lead.score}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ flexWrap: "wrap", gap: 0.5 }}
                        >
                          {(lead.products || []).slice(0, 2).map((code) => (
                            <Chip
                              key={code}
                              size="small"
                              variant="outlined"
                              label={getOyaProductLabel(code)}
                            />
                          ))}
                          {(lead.products?.length || 0) > 2 && (
                            <Chip
                              size="small"
                              label={`+${lead.products.length - 2}`}
                            />
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <ConversionChip requestId={lead.converted_request_id} />
                      </TableCell>
                      <TableCell>
                        <Chip size="small" color={res.color} label={res.label} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {lead.claimed_by
                            ? employeeMap.get(lead.claimed_by) || "موظف"
                            : "غير مستلم"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {formatShortDate(lead[dateField])}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={totalCount}
            page={page}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} من ${count}`
            }
          />
        </Paper>
      )}

      <OyaLeadDrawer
        lead={selectedLead}
        onClose={() => setSelectedId(null)}
      />
    </Stack>
  );
}
