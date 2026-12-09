import { memo, useMemo } from "react";
import { Paper } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { getRequestsColumns } from "./requestsColumns";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const RequestsTable = memo(function RequestsTable({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  isManager = false,
  onRowClick,
}) {
  const columns = useMemo(() => getRequestsColumns(), []);

  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        minHeight: 0,
        width: "100%",
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        overflow: "hidden",
        bgcolor: "background.paper",
      }}
    >
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={rowCount}
        loading={loading}
        paginationMode="server"
        sortingMode="server"
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        checkboxSelection={isManager}
        disableRowSelectionOnClick
        disableColumnFilter
        disableColumnMenu
        rowHeight={60}
        onRowClick={onRowClick ? (params) => onRowClick(params.row) : undefined}
        localeText={{
          noRowsLabel: "لا توجد طلبات مطابقة للعرض",
          MuiTablePagination: {
            labelRowsPerPage: "عدد الصفوف:",
            labelDisplayedRows: ({ from, to, count }) =>
              `${from}–${to} من ${count !== -1 ? count : `أكثر من ${to}`}`,
          },
        }}
        sx={{
          border: 0,
          height: "100%",
          "& .MuiDataGrid-columnHeaders": {
            bgcolor: "background.subtle",
            borderBottom: 1,
            borderColor: "divider",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 700,
            color: "text.secondary",
            fontSize: "0.8125rem",
          },
          "& .MuiDataGrid-cell": {
            display: "flex",
            alignItems: "center",
            borderColor: "divider",
          },
          "& .MuiDataGrid-row": {
            cursor: onRowClick ? "pointer" : "default",
            "&:hover": {
              bgcolor: "primary.light",
            },
          },
        }}
      />
    </Paper>
  );
});

export default RequestsTable;
