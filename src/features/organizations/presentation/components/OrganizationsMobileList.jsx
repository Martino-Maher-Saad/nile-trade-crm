import { memo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

const OrganizationsMobileList = memo(function OrganizationsMobileList({
  rows = [],
  rowCount = 0,
  loading = false,
  paginationModel,
  onPaginationModelChange,
  onEdit,
  onViewRequests,
}) {
  const totalPages = Math.max(1, Math.ceil(rowCount / paginationModel.pageSize));

  if (loading && rows.length === 0) {
    return (
      <Stack sx={{ py: 6, alignItems: "center" }}>
        <CircularProgress />
      </Stack>
    );
  }

  if (rows.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          لا توجد مؤسسات مطابقة للعرض
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={1.5} sx={{ flex: 1, minHeight: 0 }}>
      <Stack spacing={1.25} sx={{ flex: 1, overflowY: "auto" }}>
        {rows.map((row) => (
          <Card
            key={row.id}
            elevation={0}
            onClick={() => onViewRequests?.(row)}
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
                  sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
                >
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    color="primary.main"
                    sx={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {row.code}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {[row.governorateName, row.centerName]
                      .filter(Boolean)
                      .join(" - ")}
                  </Typography>
                </Stack>

                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {row.name}
                  </Typography>
                  {row.address && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      {row.address}
                    </Typography>
                  )}
                </Box>

                <Divider />

                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between" }}
                >
                  <Typography variant="caption" color="text.muted">
                    بواسطة: {row.createdByName}
                  </Typography>

                  <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                    {row.locationUrl && (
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
                    )}
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit?.(row);
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                    <Button
                      size="small"
                      startIcon={<AssignmentOutlinedIcon />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewRequests?.(row);
                      }}
                    >
                      الطلبات
                    </Button>
                  </Stack>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>

      {rowCount > paginationModel.pageSize && (
        <Paper
          elevation={0}
          sx={{
            px: 1.5,
            py: 0.75,
            border: 1,
            borderColor: "divider",
            borderRadius: 2.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Button
            size="small"
            disabled={paginationModel.page === 0 || loading}
            onClick={() =>
              onPaginationModelChange((p) => ({ ...p, page: Math.max(0, p.page - 1) }))
            }
          >
            السابق
          </Button>
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            صفحة {paginationModel.page + 1} من {totalPages}
          </Typography>
          <Button
            size="small"
            disabled={paginationModel.page + 1 >= totalPages || loading}
            onClick={() =>
              onPaginationModelChange((p) => ({ ...p, page: p.page + 1 }))
            }
          >
            التالي
          </Button>
        </Paper>
      )}
    </Stack>
  );
});

export default OrganizationsMobileList;
