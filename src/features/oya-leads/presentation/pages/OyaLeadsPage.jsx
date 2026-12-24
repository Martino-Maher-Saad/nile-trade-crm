import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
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
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import PendingOutlinedIcon from "@mui/icons-material/PendingOutlined";
import { useAuth } from "../../../auth/context/AuthContext";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useIsMobile } from "../../../../shared/hooks/useIsMobile";
import {
  OYA_RESULTS,
  getOyaProductLabel,
  getOyaResultMeta,
} from "../../constants/oyaOptions";
import { useOyaLeads, useUpdateOyaLead } from "../../hooks/useOyaLeads";
import OyaLeadDrawer from "../components/OyaLeadDrawer";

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
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const isMobile = useIsMobile();

  const [resultFilter, setResultFilter] = useState("all");
  const [claimFilter, setClaimFilter] = useState("all");
  const [conversionFilter, setConversionFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

  const {
    data: leads = [],
    isPending,
    isFetching,
    error,
    refetch,
  } = useOyaLeads({ resultFilter, claimFilter, conversionFilter });

  const updateMutation = useUpdateOyaLead();

  const employeeMap = useMemo(
    () => new Map((lookups?.employees ?? []).map((e) => [e.id, e.full_name])),
    [lookups?.employees],
  );

  const selectedLead = useMemo(
    () => leads.find((l) => l.external_id === selectedId) || null,
    [leads, selectedId],
  );

  const handleQuickClaim = (e, lead) => {
    e.stopPropagation();
    updateMutation.mutate({
      externalId: lead.external_id,
      patch: { claimed_by: user?.id },
    });
  };

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      {/* Toolbar */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            عملاء OYA ({leads.length})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            تابع حالة الاستلام والتحويل لطلب — اضغط على أي عميل لفتح التفاصيل
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}
        >
          <TextField
            select
            size="small"
            label="التحويل لطلب"
            value={conversionFilter}
            onChange={(e) => setConversionFilter(e.target.value)}
            sx={{ minWidth: 155 }}
          >
            <MenuItem value="all">الكل</MenuItem>
            <MenuItem value="not_converted">لم يُحوَّل لطلب</MenuItem>
            <MenuItem value="converted">تم تحويله لطلب</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="حالة الاستلام"
            value={claimFilter}
            onChange={(e) => setClaimFilter(e.target.value)}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="all">الكل</MenuItem>
            <MenuItem value="unclaimed">غير مستلم</MenuItem>
            <MenuItem value="claimed">مستلم</MenuItem>
          </TextField>

          <TextField
            select
            size="small"
            label="النتيجة"
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            sx={{ minWidth: 145 }}
          >
            <MenuItem value="all">الكل</MenuItem>
            <MenuItem value="unset">غير محدد</MenuItem>
            {OYA_RESULTS.map((r) => (
              <MenuItem key={r.code} value={r.code}>
                {r.label}
              </MenuItem>
            ))}
          </TextField>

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
        </Stack>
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
                      {lead.claimed_by ? (
                        <Chip
                          size="small"
                          label={employeeMap.get(lead.claimed_by) || "مستلم"}
                        />
                      ) : (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={(e) => handleQuickClaim(e, lead)}
                          disabled={updateMutation.isPending}
                        >
                          استلام
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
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
                <TableCell align="center">إجراء</TableCell>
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
                      {lead.claimed_by ? (
                        <Typography variant="body2">
                          {employeeMap.get(lead.claimed_by) || "موظف"}
                        </Typography>
                      ) : (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={(e) => handleQuickClaim(e, lead)}
                          disabled={updateMutation.isPending}
                        >
                          استلام
                        </Button>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="text"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(lead.external_id);
                        }}
                      >
                        التفاصيل
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <OyaLeadDrawer
        lead={selectedLead}
        onClose={() => setSelectedId(null)}
      />
    </Stack>
  );
}
