import { memo } from "react";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { useLookups } from "../../../../shared/lookups/useLookups";
import {
  calcDurationHours,
  roundOneDecimal,
} from "../../data/dailyReportsMapper";

export const createEmptyReportItem = () => ({
  from: "09:00",
  to: "10:00",
  activity_type_id: "",
  activity_name: "",
  summary: "",
});

export const validateReportItems = (items) => {
  if (!items.length) return "يجب إضافة فترة عمل واحدة على الأقل";
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item.from || !item.to) return `يرجى تحديد وقت البداية والنهاية في البند رقم ${i + 1}`;
    if (calcDurationHours(item.from, item.to) <= 0) {
      return `وقت النهاية يجب أن يكون بعد وقت البداية في البند رقم ${i + 1}`;
    }
    if (!item.activity_type_id) return `يرجى اختيار نوع النشاط في البند رقم ${i + 1}`;
    if (!item.summary?.trim()) return `يرجى كتابة ملخص العمل في البند رقم ${i + 1}`;
  }
  return null;
};

const ReportItemsEditor = memo(function ReportItemsEditor({ items, onChange }) {
  const { data: lookups } = useLookups();
  const activityTypes = lookups?.reportActivityTypes ?? [];

  const totalHours = roundOneDecimal(
    items.reduce((sum, item) => sum + calcDurationHours(item.from, item.to), 0),
  );

  const handleItemChange = (index, key, value) => {
    const next = items.map((item, idx) => {
      if (idx !== index) return item;
      const updated = { ...item, [key]: value };
      if (key === "activity_type_id") {
        const found = activityTypes.find((a) => a.id === Number(value));
        updated.activity_name = found?.name_ar || "";
      }
      return updated;
    });
    onChange(next);
  };

  const handleAddRow = () => {
    const last = items[items.length - 1];
    onChange([
      ...items,
      {
        ...createEmptyReportItem(),
        from: last?.to || "09:00",
        to: last?.to || "10:00",
      },
    ]);
  };

  const handleRemoveRow = (index) => {
    if (items.length <= 1) return;
    onChange(items.filter((_, idx) => idx !== index));
  };

  return (
    <Stack spacing={1.5}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Typography variant="subtitle2" fontWeight={700}>
          نقاط العمل اليومي ({items.length})
        </Typography>

        <Typography variant="subtitle2" fontWeight={700} color="primary.main">
          الإجمالي: {totalHours} ساعة / نقطة
        </Typography>
      </Stack>

      {items.map((item, index) => {
        const hours = calcDurationHours(item.from, item.to);
        return (
          <Paper
            key={index}
            elevation={0}
            sx={{
              p: 1.5,
              border: 1,
              borderColor: "divider",
              borderRadius: 2,
              bgcolor: "background.subtle",
            }}
          >
            <Stack spacing={1.25}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr 1fr",
                    sm: "120px 120px 1fr auto auto",
                  },
                  gap: 1,
                  alignItems: "center",
                }}
              >
                <TextField
                  type="time"
                  size="small"
                  label="من"
                  value={item.from}
                  onChange={(e) => handleItemChange(index, "from", e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />

                <TextField
                  type="time"
                  size="small"
                  label="إلى"
                  value={item.to}
                  onChange={(e) => handleItemChange(index, "to", e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />

                <TextField
                  select
                  size="small"
                  label="نوع النشاط *"
                  value={item.activity_type_id}
                  onChange={(e) =>
                    handleItemChange(index, "activity_type_id", e.target.value)
                  }
                >
                  {activityTypes.map((act) => (
                    <MenuItem key={act.id} value={act.id}>
                      {act.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <Typography
                  variant="caption"
                  fontWeight={700}
                  color={hours > 0 ? "success.main" : "error.main"}
                  sx={{ px: 1, whiteSpace: "nowrap" }}
                >
                  {hours} س
                </Typography>

                <Tooltip title="حذف البند">
                  <span>
                    <IconButton
                      size="small"
                      color="error"
                      disabled={items.length <= 1}
                      onClick={() => handleRemoveRow(index)}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>

              <TextField
                fullWidth
                size="small"
                multiline
                maxRows={2}
                label="ملخص ما تم إنجازه *"
                placeholder="مثال: مكالمات متابعة مع 8 عملاء..."
                value={item.summary}
                onChange={(e) =>
                  handleItemChange(index, "summary", e.target.value)
                }
              />
            </Stack>
          </Paper>
        );
      })}

      <Box>
        <Button
          size="small"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAddRow}
        >
          إضافة فترة عمل أخرى
        </Button>
      </Box>
    </Stack>
  );
});

export default ReportItemsEditor;
