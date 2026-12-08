import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { DataGrid } from "@mui/x-data-grid";
import { MOCK_REQUESTS } from "../../data/requests";

const columns = [
  { field: "id", headerName: "الكود", width: 110 },
  { field: "lead_phone", headerName: "التليفون", minWidth: 150 },
  { field: "request_type_id", headerName: "النوع", width: 120 },
  { field: "stage_id", headerName: "المرحلة", width: 150 },
  {
    field: "last_activity_at",
    headerName: "آخر تحديث",
    minWidth: 180,
    flex: 1,
  },
];

export default function RequestsPage() {
  return (
    <Box sx={{ width: "100%" }}>
      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
        <Button size="small">Remove a row</Button>
        <Button size="small">Add a row</Button>
      </Stack>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <DataGrid rows={MOCK_REQUESTS} columns={columns}></DataGrid>
      </div>
    </Box>
  );
}
