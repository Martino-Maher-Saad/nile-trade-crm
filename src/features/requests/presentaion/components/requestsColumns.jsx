import { Box, Typography } from "@mui/material";
import StatusChip from "../../../../shared/components/StatusChip";

const REQUEST_TYPE_TONE = {
  sales: "info",
  maintenance: "warning",
  spare_parts: "neutral",
  complaint: "error",
};

const getStageTone = (row) => {
  if (!row.isTerminal) return "info";
  if (row.stageCode?.includes("cancel") || row.stageCode?.includes("reject")) {
    return "error";
  }
  return "success";
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const getRequestsColumns = () => [
  {
    field: "code",
    headerName: "الكود",
    width: 115,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography
        variant="body2"
        sx={{ fontWeight: 700, color: "primary.main", fontFamily: "Inter, sans-serif" }}
      >
        {value}
      </Typography>
    ),
  },
  {
    field: "requestTypeName",
    headerName: "نوع الطلب",
    width: 120,
    sortable: false,
    renderCell: ({ row, value }) => (
      <StatusChip
        label={value || "—"}
        tone={REQUEST_TYPE_TONE[row.requestTypeCode] || "neutral"}
      />
    ),
  },
  {
    field: "stageName",
    headerName: "المرحلة",
    width: 155,
    sortable: false,
    renderCell: ({ row, value }) => (
      <StatusChip label={value || "—"} tone={getStageTone(row)} dot />
    ),
  },
  {
    field: "leadName",
    headerName: "العميل",
    minWidth: 185,
    flex: 1,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
        <Typography variant="body2" fontWeight={600} noWrap>
          {row.leadName || "—"}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ direction: "ltr", textAlign: "left", fontFamily: "Inter, sans-serif" }}
          noWrap
        >
          {row.leadPhone}
        </Typography>
      </Box>
    ),
  },
  {
    field: "organizationName",
    headerName: "المؤسسة",
    minWidth: 175,
    flex: 1,
    sortable: false,
    renderCell: ({ row }) =>
      row.organizationId ? (
        <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
          <Typography variant="body2" fontWeight={500} noWrap>
            {row.organizationName}
          </Typography>
          <Typography
            variant="caption"
            color="text.muted"
            sx={{ fontFamily: "Inter, sans-serif" }}
            noWrap
          >
            {row.organizationCode}
          </Typography>
        </Box>
      ) : (
        <Typography variant="caption" color="text.muted">
          عميل فردي
        </Typography>
      ),
  },
  {
    field: "governorateName",
    headerName: "الموقع",
    minWidth: 150,
    sortable: false,
    renderCell: ({ row }) => (
      <Typography variant="body2" color="text.secondary" noWrap>
        {[row.governorateName, row.centerName].filter(Boolean).join(" - ") || "—"}
      </Typography>
    ),
  },
  {
    field: "primaryRequest",
    headerName: "تفاصيل الطلب",
    minWidth: 210,
    flex: 1.2,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
        <Typography variant="body2" noWrap>
          {row.primaryRequest}
        </Typography>
        {row.secondaryRequest && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {row.secondaryRequest}
          </Typography>
        )}
      </Box>
    ),
  },
  {
    field: "assignedToName",
    headerName: "المسؤول",
    width: 145,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" fontWeight={500} noWrap>
        {value}
      </Typography>
    ),
  },
  {
    field: "lastActivityAt",
    headerName: "آخر نشاط",
    width: 165,
    sortable: true,
    renderCell: ({ value }) => (
      <Typography variant="caption" color="text.secondary">
        {formatDateTime(value)}
      </Typography>
    ),
  },
  {
    field: "createdAt",
    headerName: "تاريخ الإنشاء",
    width: 165,
    sortable: true,
    renderCell: ({ value }) => (
      <Typography variant="caption" color="text.muted">
        {formatDateTime(value)}
      </Typography>
    ),
  },
];
