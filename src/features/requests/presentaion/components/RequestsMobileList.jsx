import { memo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import StatusChip from "../../../../shared/components/StatusChip";
import MobilePagination from "../../../../shared/components/MobilePagination";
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

const RequestsMobileList = memo(function RequestsMobileList({
  rows = [],
  rowCount = 0,
  loading = false,
  paginationModel,
  onPaginationModelChange,
  canSelectRows = false,
  selectedIds = [],
  onSelectedIdsChange,
  onOpenDetails,
  onOpenReminder,
}) {
  const toggleSelect = (id) => {
    if (!onSelectedIdsChange) return;
    if (selectedIds.includes(id)) {
      onSelectedIdsChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectedIdsChange([...selectedIds, id]);
    }
  };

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
                  <Skeleton variant="text" width={85} height={24} />
                  <Skeleton variant="rounded" width={120} height={24} />
                </Stack>
                <Skeleton variant="text" width="65%" height={22} />
                <Skeleton variant="rounded" height={42} />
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
          لا توجد طلبات مطابقة للعرض
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={1.5}>
      <Stack spacing={1.25}>
        {rows.map((row) => {
          const isSelected = selectedIds.includes(row.id);
          return (
            <Card
              key={row.id}
              elevation={0}
              onClick={() => onOpenDetails?.(row)}
              sx={{
                flexShrink: 0,
                border: 1,
                borderColor: isSelected ? "primary.main" : "divider",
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
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                      {canSelectRows && (
                        <Checkbox
                          size="small"
                          checked={isSelected}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelect(row.id)}
                          sx={{ p: 0.25 }}
                        />
                      )}
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        color="primary.main"
                        sx={{ fontFamily: "Inter, sans-serif" }}
                      >
                        {row.code}
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
                      <StatusChip
                        label={row.stageName}
                        tone={getStageTone(row)}
                        dot
                      />
                    </Stack>
                  </Stack>

                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      {row.leadName || "—"} •{" "}
                      <Box
                        component="span"
                        sx={{ fontFamily: "Inter, sans-serif", direction: "ltr" }}
                      >
                        {row.leadPhone}
                      </Box>
                    </Typography>
                    {row.whatsappPhone && row.whatsappPhone !== row.leadPhone && (
                      <Typography
                        variant="caption"
                        color="success.main"
                        display="block"
                        sx={{ fontFamily: "Inter, sans-serif" }}
                      >
                        واتساب: {row.whatsappPhone}
                      </Typography>
                    )}
                    {row.extraPhones?.length > 0 && (
                      <Typography
                        variant="caption"
                        color="primary.main"
                        display="block"
                        sx={{ fontFamily: "Inter, sans-serif" }}
                      >
                        أرقام إضافية: {row.extraPhones.join(" • ")}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary" display="block">
                      {row.organizationId
                        ? row.organizationName
                        : "غير مربوط بمؤسسة"}
                      {" • "}
                      {[row.countryName, row.governorateName, row.centerName]
                        .filter(Boolean)
                        .join(" - ")}
                    </Typography>
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{
                      bgcolor: "background.subtle",
                      p: 1,
                      borderRadius: 1.5,
                    }}
                  >
                    {row.primaryRequest || "—"}
                  </Typography>

                  <Divider />

                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      المسؤول: <strong>{row.assignedToName}</strong>
                      {row.departmentId ? ` • ${row.departmentName}` : ""}
                    </Typography>

                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                      <ContactActionButtons
                        requestId={row.id}
                        phone={row.leadPhone}
                        whatsappPhone={row.whatsappPhone}
                        extraPhones={row.extraPhones}
                      />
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
                      <Button
                        size="small"
                        startIcon={<HistoryOutlinedIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetails?.(row);
                        }}
                      >
                        التفاصيل
                      </Button>
                    </Stack>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          );
        })}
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

export default RequestsMobileList;
