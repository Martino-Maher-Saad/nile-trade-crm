import { memo, useMemo } from "react";
import { Paper } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { getOrganizationsColumns } from "./organizationsColumns";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

const OrganizationsTable = memo(function OrganizationsTable({
  rows,
  rowCount,
  loading,
  paginationModel,
  onPaginationModelChange,
  onEdit,
  onViewRequests,
}) {
  const columns = useMemo(
    () => getOrganizationsColumns({ onEdit, onViewRequests }),
    [onEdit, onViewRequests],
  );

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
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        disableRowSelectionOnClick
        disableColumnFilter
        disableColumnMenu
        slotProps={{
          loadingOverlay: {
            variant: "skeleton",
            noRowsVariant: "skeleton",
          },
        }}
        rowHeight={54}
        onRowClick={onViewRequests ? (params) => onViewRequests(params.row) : undefined}
        localeText={{
          noRowsLabel: "لا توجد مؤسسات مطابقة للعرض",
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
            cursor: onViewRequests ? "pointer" : "default",
            "&:hover": {
              bgcolor: "primary.light",
            },
          },
        }}
      />
    </Paper>
  );
});

export default OrganizationsTable;
