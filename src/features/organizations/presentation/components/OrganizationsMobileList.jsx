import { memo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import MobilePagination from "../../../../shared/components/MobilePagination";

const OrganizationsMobileList = memo(function OrganizationsMobileList({
  rows = [],
  rowCount = 0,
  loading = false,
  paginationModel,
  onPaginationModelChange,
  onEdit,
  onViewRequests,
}) {
  if (loading && rows.length === 0) {
    return (
      <Stack spacing={1.25}>
        {[1, 2, 3, 4].map((n) => (
          <Card
            key={n}
            elevation={0}
            sx={{ border: 1, borderColor: "divider", borderRadius: 2.5 }}
          >
            <CardContent sx={{ p: 1.75 }}>
              <Stack spacing={1}>
                <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                  <Skeleton variant="text" width={80} height={24} />
                  <Skeleton variant="text" width={110} height={20} />
                </Stack>
                <Skeleton variant="text" width="75%" height={26} />
                <Skeleton variant="text" width="50%" height={20} />
              </Stack>
            </CardContent>
          </Card>
        ))}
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
    <Stack spacing={1.5}>
      <Stack spacing={1.25}>
        {rows.map((row) => (
          <Card
            key={row.id}
            elevation={0}
            onClick={() => onViewRequests?.(row)}
            sx={{
              flexShrink: 0,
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

      <MobilePagination
        page={paginationModel.page}
        pageSize={paginationModel.pageSize}
        totalCount={rowCount}
        loading={loading}
        onPageChange={(nextPage) =>
          onPaginationModelChange((p) => ({ ...p, page: nextPage }))
        }
        onPageSizeChange={(nextSize) =>
          onPaginationModelChange({ page: 0, pageSize: nextSize })
        }
      />
    </Stack>
  );
});

export default OrganizationsMobileList;
