import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

export const getOrganizationsColumns = ({ onEdit, onViewRequests } = {}) => [
  {
    field: "code",
    headerName: "الكود",
    width: 110,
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
    field: "name",
    headerName: "اسم المؤسسة",
    minWidth: 220,
    flex: 1.2,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" fontWeight={600} noWrap>
        {value}
      </Typography>
    ),
  },
  {
    field: "governorateName",
    headerName: "المحافظة / المركز",
    minWidth: 160,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: "flex", flexDirection: "column", justifyContent: "center", py: 0.5 }}>
        <Typography variant="body2" fontWeight={500} noWrap>
          {row.governorateName}
        </Typography>
        <Typography variant="caption" color="text.secondary" noWrap>
          {row.centerName}
        </Typography>
      </Box>
    ),
  },
  {
    field: "address",
    headerName: "العنوان",
    minWidth: 190,
    flex: 1,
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
    field: "createdByName",
    headerName: "أضيف بواسطة",
    width: 145,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="body2" color="text.secondary" noWrap>
        {value}
      </Typography>
    ),
  },
  {
    field: "createdAt",
    headerName: "تاريخ الإضافة",
    width: 130,
    sortable: false,
    renderCell: ({ value }) => (
      <Typography variant="caption" color="text.muted">
        {formatDate(value)}
      </Typography>
    ),
  },
  {
    field: "actions",
    headerName: "إجراءات",
    width: 115,
    align: "center",
    headerAlign: "center",
    sortable: false,
    renderCell: ({ row }) => (
      <Stack direction="row" spacing={0.5}>
        <Tooltip title="عرض طلبات المؤسسة">
          <IconButton
            size="small"
            color="primary"
            onClick={(e) => {
              e.stopPropagation();
              onViewRequests?.(row);
            }}
          >
            <AssignmentOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="تعديل بيانات المؤسسة">
          <IconButton
            size="small"
            color="inherit"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(row);
            }}
          >
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    ),
  },
];
