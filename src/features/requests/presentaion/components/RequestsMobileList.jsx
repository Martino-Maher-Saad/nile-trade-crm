import { memo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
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
}) {
  const totalPages = Math.max(1, Math.ceil(rowCount / paginationModel.pageSize));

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
          لا توجد طلبات مطابقة للعرض
        </Typography>
      </Paper>
    );
  }

  return (
    <Stack spacing={1.5} sx={{ flex: 1, minHeight: 0 }}>
      <Stack spacing={1.25} sx={{ flex: 1, overflowY: "auto" }}>
        {rows.map((row) => {
          const isSelected = selectedIds.includes(row.id);
          return (
            <Card
              key={row.id}
              elevation={0}
              onClick={() => onOpenDetails?.(row)}
              sx={{
                border: 1,
                borderColor: isSelected ? "primary.main" : "divider",
                borderRadius: 2.5,
                cursor: "pointer",
              }}
            >
              <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                <Stack spacing={1}>
                  {/* الصف العلوي: تحديد + كود + نوع + مرحلة */}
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
                        label={row.requestTypeName}
                        tone={REQUEST_TYPE_TONE[row.requestTypeCode] || "neutral"}
                      />
                      <StatusChip
                        label={row.stageName}
                        tone={getStageTone(row)}
                        dot
                      />
                    </Stack>
                  </Stack>

                  {/* بيانات العميل والمؤسسة والموقع */}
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
                    <Typography variant="caption" color="text.secondary" display="block">
                      {row.organizationId
                        ? row.organizationName
                        : "غير مربوط بمؤسسة"}
                      {" • "}
                      {[row.governorateName, row.centerName]
                        .filter(Boolean)
                        .join(" - ")}
                    </Typography>
                  </Box>

                  {/* الطلب الرئيسي */}
                  <Typography
                    variant="body2"
                    sx={{
                      bgcolor: "background.subtle",
                      p: 1,
                      borderRadius: 1.5,
                    }}
                  >
                    {row.primaryRequest}
                  </Typography>

                  <Divider />

                  {/* الفوتر */}
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", justifyContent: "space-between" }}
                  >
                    <Typography variant="caption" color="text.secondary">
                      المسؤول: <strong>{row.assignedToName}</strong>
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

      {/* شريط الصفحات */}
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

export default RequestsMobileList;
