import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import StatusChip from "../../../../shared/components/StatusChip";
import ContactActionButtons from "./ContactActionButtons";

const REQUEST_TYPE_TONE = {
  sales: "info",
  maintenance: "warning",
  spare_parts: "neutral",
  complaint: "error",
};

const getStageTone = (row) => {
  const code = row.stageCode || "";
  if (code === "lost" || code.includes("cancel") || code.includes("reject")) {
    return "error";
  }
  if (code === "won" || row.isTerminal) return "success";
  if (code === "postponed") return "warning";
  if (code === "no_answer") return "neutral";
  return "info";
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

export const getRequestsColumns = ({ onOpenDetails, onOpenReminder } = {}) => [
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
    field: "stageName",
    headerName: "المرحلة",
    width: 150,
    sortable: false,
    renderCell: ({ row, value }) => (
      <StatusChip label={value || "—"} tone={getStageTone(row)} dot />
    ),
  },
  {
    field: "leadPhone",
    headerName: "العميل",
    minWidth: 175,
    sortable: false,
    renderCell: ({ row }) => {
      const extraCount = row.extraPhones?.length || 0;
      const extraTooltip = extraCount
        ? `أرقام إضافية: ${row.extraPhones.join(" / ")}`
        : "";

      return (
        <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
          <Tooltip title={extraTooltip} arrow disableHoverListener={!extraCount}>
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{ direction: "ltr", textAlign: "left", fontFamily: "Inter, sans-serif" }}
              noWrap
            >
              {row.leadPhone}
              {extraCount > 0 && (
                <Box component="span" sx={{ color: "primary.main", fontSize: "0.75rem", ml: 0.5 }}>
                  (+{extraCount})
                </Box>
              )}
            </Typography>
          </Tooltip>
          {row.leadName && (
            <Typography variant="caption" color="text.secondary" noWrap>
              {row.leadName}
            </Typography>
          )}
        </Box>
      );
    },
  },
  {
    field: "organizationName",
    headerName: "المؤسسة",
    minWidth: 170,
    flex: 0.9,
    sortable: false,
    renderCell: ({ row }) =>
      row.organizationId ? (
        <Typography variant="body2" fontWeight={500} noWrap>
          {row.organizationName}
        </Typography>
      ) : (
        <Typography variant="caption" color="text.muted">
          غير مربوط بمؤسسة
        </Typography>
      ),
  },
  {
    field: "countryName",
    headerName: "الدولة",
    width: 105,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" fontWeight={500} noWrap>
        {value || "—"}
      </Typography>
    ),
  },
  {
    field: "governorateName",
    headerName: "المحافظة / المركز",
    minWidth: 155,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
        <Typography variant="body2" fontWeight={500} noWrap>
          {row.governorateName || "—"}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap>
          {row.centerName || "—"}
        </Typography>
      </Box>
    ),
  },
  {
    field: "address",
    headerName: "العنوان",
    minWidth: 160,
    flex: 0.9,
    sortable: false,
    renderCell: ({ value }) => (
      <Tooltip title={value || ""} arrow disableHoverListener={!value}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {value || "—"}
        </Typography>
      </Tooltip>
    ),
  },
  {
    field: "locationUrl",
    headerName: "الموقع",
    width: 85,
    align: "center",
    headerAlign: "center",
    sortable: false,
    renderCell: ({ value }) =>
      value ? (
        <Tooltip title="فتح الموقع على الخريطة">
          <IconButton
            size="small"
            color="primary"
            component="a"
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            <LocationOnOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Typography variant="caption" color="text.muted">
          —
        </Typography>
      ),
  },
  {
    field: "assignedToName",
    headerName: "المسؤول",
    width: 140,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" fontWeight={500} noWrap>
        {value}
      </Typography>
    ),
  },
  {
    field: "departmentName",
    headerName: "القسم",
    width: 120,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" color="text.secondary" noWrap>
        {value || "—"}
      </Typography>
    ),
  },
  {
    field: "sourceName",
    headerName: "المصدر",
    width: 115,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" color="text.secondary" noWrap>
        {value || "—"}
      </Typography>
    ),
  },
  {
    field: "primaryRequest",
    headerName: "الطلب الرئيسي / الفرعي",
    minWidth: 210,
    flex: 1.2,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
        <Typography variant="body2" fontWeight={500} noWrap>
          {row.primaryRequest || "—"}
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
    field: "lastNote",
    headerName: "آخر ملاحظة",
    minWidth: 190,
    flex: 1,
    sortable: false,
    renderCell: ({ row }) => {
      const list = row.notes || [];
      const latest = list.length > 0 ? list[list.length - 1] : null;
      const text = latest?.note || latest?.text || "";
      return (
        <Tooltip title={text} arrow disableHoverListener={!text}>
          <Typography variant="body2" color="text.secondary" noWrap>
            {text || "—"}
          </Typography>
        </Tooltip>
      );
    },
  },
  {
    field: "lastActivityAt",
    headerName: "آخر نشاط",
    width: 155,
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
    width: 155,
    sortable: true,
    renderCell: ({ value }) => (
      <Typography variant="caption" color="text.muted">
        {formatDateTime(value)}
      </Typography>
    ),
  },
  {
    field: "actions",
    headerName: "إجراءات",
    width: 155,
    align: "center",
    headerAlign: "center",
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <ContactActionButtons requestId={row.id} phone={row.leadPhone} />
        <Tooltip title={row.reminderAt ? "تعديل التذكير" : "إضافة تذكير"}>
          <IconButton
            size="small"
            color={row.reminderAt ? "warning" : "default"}
            onClick={(e) => {
              e.stopPropagation();
              onOpenReminder?.(row);
            }}
          >
            {row.reminderAt ? (
              <NotificationsActiveOutlinedIcon fontSize="small" />
            ) : (
              <NotificationsNoneOutlinedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
        <Tooltip title="عرض التفاصيل والتاريخ">
          <IconButton
            size="small"
            color="primary"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails?.(row);
            }}
          >
            <HistoryOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
  },
];
