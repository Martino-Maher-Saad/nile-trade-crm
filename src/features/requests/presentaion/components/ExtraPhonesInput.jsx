import { memo, useState } from "react";
import { Box, Button, Chip, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";

const ExtraPhonesInput = memo(function ExtraPhonesInput({
  phones = [],
  onChange,
  disabled = false,
  primaryPhone = "",
  whatsappPhone = "",
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const cleanPrimary = sanitizeDigitsOnly(primaryPhone);
  const cleanWa = sanitizeDigitsOnly(whatsappPhone);

  const handleAdd = () => {
    const clean = sanitizeDigitsOnly(draft);
    if (!clean) return;
    if (cleanPrimary && clean === cleanPrimary) {
      setError("هذا الرقم هو الرقم الأساسي للعميل بالفعل");
      return;
    }
    if (cleanWa && clean === cleanWa) {
      setError("هذا الرقم هو رقم الواتساب للعميل بالفعل");
      return;
    }
    if (phones.some((p) => sanitizeDigitsOnly(p) === clean)) {
      setError("هذا الرقم مضاف بالفعل في الأرقام الإضافية");
      return;
    }
    setError("");
    onChange?.([...phones, clean]);
    setDraft("");
  };

  const handleRemove = (target) => {
    setError("");
    onChange?.(phones.filter((p) => p !== target));
  };

  return (
    <Box>
      {!disabled && (
        <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
          <TextField
            fullWidth
            size="small"
            label="أرقام تليفون إضافية (اختياري)"
            placeholder="01xxxxxxxxx"
            value={draft}
            error={Boolean(error)}
            helperText={error || undefined}
            slotProps={{ htmlInput: { inputMode: "numeric" } }}
            onChange={(e) => {
              setDraft(sanitizeDigitsOnly(e.target.value));
              if (error) setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAdd();
              }
            }}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAdd}
            disabled={!draft}
            sx={{ height: 40, flexShrink: 0 }}
          >
            إضافة
          </Button>
        </Stack>
      )}

      {phones.length > 0 && (
        <Stack
          direction="row"
          spacing={0.75}
          sx={{ mt: disabled ? 0 : 1, flexWrap: "wrap", gap: 0.75 }}
        >
          {disabled && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ alignSelf: "center" }}
            >
              أرقام إضافية:
            </Typography>
          )}
          {phones.map((phone) => (
            <Chip
              key={phone}
              size="small"
              label={phone}
              onDelete={disabled ? undefined : () => handleRemove(phone)}
              sx={{ fontFamily: "Inter, sans-serif", direction: "ltr" }}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
});

export default ExtraPhonesInput;
