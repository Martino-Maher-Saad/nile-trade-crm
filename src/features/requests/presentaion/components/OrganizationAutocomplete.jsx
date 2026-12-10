import { memo, useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  CircularProgress,
  Collapse,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import { useQuery } from "@tanstack/react-query";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { findOrganizations } from "../../data/requestsRepo";

/**
 * مكون اختيار المؤسسة: يدعم البحث بالاسم مباشرة أو التصفية بالمحافظة والمركز
 */
const OrganizationAutocomplete = memo(function OrganizationAutocomplete({
  value = null,
  onChange,
  label = "المؤسسة",
  size = "small",
  fullWidth = true,
}) {
  const { data: lookups } = useLookups();
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showAreaFilter, setShowAreaFilter] = useState(false);
  const [govId, setGovId] = useState("");
  const [centerId, setCenterId] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [inputValue]);

  const centers = useMemo(() => {
    if (!govId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(govId),
    );
  }, [lookups?.centers, govId]);

  const hasSearchCriteria = Boolean(debouncedQuery || govId || centerId);

  const { data: options = [], isFetching } = useQuery({
    queryKey: [
      "organizations",
      "picker",
      { query: debouncedQuery, govId: govId || null, centerId: centerId || null },
    ],
    queryFn: () =>
      findOrganizations({
        query: debouncedQuery,
        governorateId: govId ? Number(govId) : null,
        centerId: centerId ? Number(centerId) : null,
      }),
    enabled: hasSearchCriteria,
    staleTime: 1000 * 60 * 5,
  });

  const handleGovChange = (e) => {
    const val = e.target.value;
    setGovId(val);
    setCenterId("");
    if (val) setOpen(true);
  };

  const handleCenterChange = (e) => {
    const val = e.target.value;
    setCenterId(val);
    if (val || govId) setOpen(true);
  };

  return (
    <Box sx={{ width: fullWidth ? "100%" : "auto" }}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
        <Autocomplete
          fullWidth
          size={size}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          value={value}
          options={options}
          loading={isFetching}
          filterOptions={(x) => x}
          getOptionLabel={(opt) => opt?.name || ""}
          isOptionEqualToValue={(opt, val) => opt.id === val?.id}
          onChange={(_, newValue) => onChange?.(newValue)}
          onInputChange={(_, newInput, reason) => {
            if (reason === "input" || reason === "clear") {
              setInputValue(newInput);
            }
          }}
          noOptionsText={
            hasSearchCriteria
              ? "لا توجد مؤسسات مطابقة"
              : "اكتب اسم المؤسسة أو اختر المحافظة"
          }
          renderInput={(params) => {
            const baseInput = params.slotProps?.input ?? params.InputProps ?? {};
            return (
              <TextField
                {...params}
                label={label}
                slotProps={{
                  ...params.slotProps,
                  input: {
                    ...baseInput,
                    endAdornment: (
                      <>
                        {isFetching ? <CircularProgress size={16} /> : null}
                        {baseInput.endAdornment}
                      </>
                    ),
                  },
                }}
              />
            );
          }}
        />

        <Tooltip title="تصفية المؤسسات بالمحافظة والمركز">
          <IconButton
            size="small"
            color={showAreaFilter || govId ? "primary" : "default"}
            onClick={() => setShowAreaFilter((prev) => !prev)}
          >
            <FilterListIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>

      <Collapse in={showAreaFilter}>
        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="محافظة المؤسسة"
            value={govId}
            onChange={handleGovChange}
          >
            <MenuItem value="">الكل</MenuItem>
            {(lookups?.governorates ?? []).map((gov) => (
              <MenuItem key={gov.id} value={gov.id}>
                {gov.name_ar}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="مركز المؤسسة"
            value={centerId}
            disabled={!govId}
            onChange={handleCenterChange}
          >
            <MenuItem value="">الكل</MenuItem>
            {centers.map((center) => (
              <MenuItem key={center.id} value={center.id}>
                {center.name_ar}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Collapse>
    </Box>
  );
});

export default OrganizationAutocomplete;
