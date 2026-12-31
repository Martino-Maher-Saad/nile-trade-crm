import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import StatusChip from "../../../../shared/components/StatusChip";
import ContactActionButtons from "./ContactActionButtons";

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

const formatDateTimeParts = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { dateStr: String(value), timeStr: "" };
  const pad = (n) => String(n).padStart(2, "0");
  const rawHours = date.getHours();
  const period = rawHours >= 12 ? "PM" : "AM";
  const hours12 = rawHours % 12 || 12;
  return {
    dateStr: `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`,
    timeStr: `${pad(hours12)}:${pad(date.getMinutes())} ${period}`,
  };
};

const tooltipSlotProps = {
  tooltip: {
    sx: {
      maxWidth: 360,
      whiteSpace: "pre-line",
      fontSize: "0.82rem",
    },
  },
};

export const getRequestsColumns = ({ onOpenDetails, onOpenReminder } = {}) => [
  // 1. الكود
  {
    field: "code",
    headerName: "الكود",
    width: 95,
    sortable: false,
    renderCell: ({ value }) => (
      <Tooltip title={value || ""} arrow slotProps={tooltipSlotProps}>
        <Typography
          variant="body2"
          noWrap
          sx={{
            fontWeight: 700,
            color: "primary.main",
            fontFamily: "Inter, sans-serif",
          }}
        >
          {value}
        </Typography>
      </Tooltip>
    ),
  },
  // 2. اسم ورقم العميل
  {
    field: "leadPhone",
    headerName: "العميل",
    width: 155,
    sortable: false,
    renderCell: ({ row }) => {
      const extraCount = row.extraPhones?.length || 0;
      const hasDistinctWa =
        Boolean(row.whatsappPhone) && row.whatsappPhone !== row.leadPhone;
      const tipLines = [
        row.leadName ? `الاسم: ${row.leadName}` : "",
        row.roleInOrg ? `الوظيفة: ${row.roleInOrg}` : "",
        `الأساسي: ${row.leadPhone}`,
        hasDistinctWa ? `واتساب: ${row.whatsappPhone}` : "",
        extraCount ? `أرقام إضافية: ${row.extraPhones.join(" / ")}` : "",
      ].filter(Boolean);

      return (
        <Tooltip
          title={tipLines.join("\n")}
          arrow
          slotProps={tooltipSlotProps}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              py: 0.5,
              width: "100%",
              minWidth: 0,
            }}
          >
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{ fontFamily: "Inter, sans-serif" }}
              noWrap
            >
              {row.leadPhone}
              {extraCount > 0 && (
                <Box
                  component="span"
                  sx={{ color: "primary.main", fontSize: "0.75rem", ml: 0.5 }}
                >
                  (+{extraCount})
                </Box>
              )}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {row.leadName || "—"}
              {hasDistinctWa ? ` • واتس: ${row.whatsappPhone}` : ""}
            </Typography>
          </Box>
        </Tooltip>
      );
    },
  },
  // 3. القسم
  {
    field: "departmentName",
    headerName: "القسم",
    width: 105,
    sortable: false,
    renderCell: ({ value }) => (
      <Tooltip
        title={value && value !== "—" ? value : ""}
        arrow
        disableHoverListener={!value || value === "—"}
        slotProps={tooltipSlotProps}
      >
        <Typography variant="body2" color="text.secondary" noWrap>
          {value || "—"}
        </Typography>
      </Tooltip>
    ),
  },
  // 4. المرحلة
  {
    field: "stageName",
    headerName: "المرحلة",
    width: 130,
    sortable: false,
    renderCell: ({ row, value }) => (
      <Tooltip
        title={value || ""}
        arrow
        disableHoverListener={!value}
        slotProps={tooltipSlotProps}
      >
        <Box sx={{ maxWidth: "100%", overflow: "hidden" }}>
          <StatusChip label={value || "—"} tone={getStageTone(row)} dot />
        </Box>
      </Tooltip>
    ),
  },
  // 5. الموظف المسؤول (LTR لأن الأسماء بالإنجليزي)
  {
    field: "assignedToName",
    headerName: "المسؤول",
    width: 120,
    sortable: false,
    renderCell: ({ value }) => (
      <Tooltip
        title={value || ""}
        arrow
        disableHoverListener={!value}
        slotProps={tooltipSlotProps}
      >
        <Box
          dir="ltr"
          style={{ direction: "ltr", textAlign: "left" }}
          sx={{ width: "100%", minWidth: 0, overflow: "hidden" }}
        >
          <Typography
            variant="body2"
            fontWeight={500}
            noWrap
            dir="ltr"
            style={{ direction: "ltr", textAlign: "left" }}
            sx={{
              width: "100%",
              fontFamily: "Inter, sans-serif",
            }}
          >
            {value || "—"}
          </Typography>
        </Box>
      </Tooltip>
    ),
  },
  // 6. الطلب الرئيسي / الفرعي
  {
    field: "primaryRequest",
    headerName: "الطلب الرئيسي / الفرعي",
    width: 175,
    sortable: false,
    renderCell: ({ row }) => {
      const tipText = [
        row.primaryRequest ? `الرئيسي: ${row.primaryRequest}` : "",
        row.secondaryRequest ? `الفرعي: ${row.secondaryRequest}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      return (
        <Tooltip
          title={tipText}
          arrow
          disableHoverListener={!tipText}
          slotProps={tooltipSlotProps}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              py: 0.5,
              width: "100%",
              minWidth: 0,
            }}
          >
            <Typography variant="body2" fontWeight={500} noWrap>
              {row.primaryRequest || "—"}
            </Typography>
            {row.secondaryRequest && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {row.secondaryRequest}
              </Typography>
            )}
          </Box>
        </Tooltip>
      );
    },
  },
  // 7. آخر ملاحظة
  {
    field: "lastNote",
    headerName: "آخر ملاحظة",
    width: 165,
    sortable: false,
    renderCell: ({ row }) => {
      const list = Array.isArray(row.notes) ? row.notes : [];
      const latest = list.length > 0 ? list[list.length - 1] : null;
      const text =
        typeof latest === "string"
          ? latest
          : latest?.note || latest?.text || latest?.message || "";
      return (
        <Tooltip
          title={text}
          arrow
          disableHoverListener={!text}
          slotProps={tooltipSlotProps}
        >
          <Typography
            variant="body2"
            color="text.secondary"
            noWrap
            sx={{ width: "100%" }}
          >
            {text || "—"}
          </Typography>
        </Tooltip>
      );
    },
  },
  // 8. المكان / العنوان
  {
    field: "locationSummary",
    headerName: "المكان / العنوان",
    width: 155,
    sortable: false,
    renderCell: ({ row }) => {
      const isEgypt = (row.countryName || "").trim() === "مصر";
      const line1 = isEgypt
        ? [row.governorateName, row.centerName].filter(Boolean).join(" • ")
        : row.countryName && row.countryName !== "—"
          ? row.countryName
          : "";
      const line2 = (row.address || "").trim();
      const tooltipText = [line1, line2].filter(Boolean).join("\n");

      if (!line1 && !line2) {
        return (
          <Typography variant="caption" color="text.muted">
            —
          </Typography>
        );
      }

      return (
        <Tooltip
          title={tooltipText}
          arrow
          disableHoverListener={!tooltipText}
          slotProps={tooltipSlotProps}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              py: 0.5,
              width: "100%",
              minWidth: 0,
            }}
          >
            {line1 && (
              <Typography variant="body2" fontWeight={500} noWrap>
                {line1}
              </Typography>
            )}
            {line2 && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {line2}
              </Typography>
            )}
          </Box>
        </Tooltip>
      );
    },
  },
  // 9. المصدر
  {
    field: "sourceName",
    headerName: "المصدر",
    width: 95,
    sortable: false,
    renderCell: ({ value }) => (
      <Tooltip
        title={value && value !== "—" ? value : ""}
        arrow
        disableHoverListener={!value || value === "—"}
        slotProps={tooltipSlotProps}
      >
        <Typography variant="body2" color="text.secondary" noWrap>
          {value || "—"}
        </Typography>
      </Tooltip>
    ),
  },
  // 10. آخر نشاط
  {
    field: "lastActivityAt",
    headerName: "آخر نشاط",
    width: 96,
    sortable: true,
    renderCell: ({ value }) => {
      const parts = formatDateTimeParts(value);
      if (!parts) return <Typography variant="caption" color="text.muted">—</Typography>;
      return (
        <Tooltip
          title={`${parts.dateStr} ${parts.timeStr}`}
          arrow
          slotProps={tooltipSlotProps}
        >
          <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
              sx={{ fontFamily: "Inter, sans-serif", lineHeight: 1.3 }}
            >
              {parts.dateStr}
            </Typography>
            {parts.timeStr && (
              <Typography
                variant="caption"
                color="text.muted"
                noWrap
                sx={{ fontFamily: "Inter, sans-serif", lineHeight: 1.3 }}
              >
                {parts.timeStr}
              </Typography>
            )}
          </Box>
        </Tooltip>
      );
    },
  },
  // 11. تاريخ الإنشاء
  {
    field: "createdAt",
    headerName: "تاريخ الإنشاء",
    width: 96,
    sortable: true,
    renderCell: ({ value }) => {
      const parts = formatDateTimeParts(value);
      if (!parts) return <Typography variant="caption" color="text.muted">—</Typography>;
      return (
        <Tooltip
          title={`${parts.dateStr} ${parts.timeStr}`}
          arrow
          slotProps={tooltipSlotProps}
        >
          <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              noWrap
              sx={{ fontFamily: "Inter, sans-serif", lineHeight: 1.3 }}
            >
              {parts.dateStr}
            </Typography>
            {parts.timeStr && (
              <Typography
                variant="caption"
                color="text.muted"
                noWrap
                sx={{ fontFamily: "Inter, sans-serif", lineHeight: 1.3 }}
              >
                {parts.timeStr}
              </Typography>
            )}
          </Box>
        </Tooltip>
      );
    },
  },
  // 12. الإجراءات (+ زرار الموقع)
  {
    field: "actions",
    headerName: "إجراءات",
    width: 185,
    align: "center",
    headerAlign: "center",
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        {row.locationUrl && (
          <Tooltip title="فتح الموقع على الخريطة">
            <IconButton
              size="small"
              color="primary"
              component="a"
              href={row.locationUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <LocationOnOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <ContactActionButtons
          requestId={row.id}
          phone={row.leadPhone}
          whatsappPhone={row.whatsappPhone}
          extraPhones={row.extraPhones}
        />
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
