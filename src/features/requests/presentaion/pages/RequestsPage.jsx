import { useCallback, useMemo, useState } from "react";
import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAuth } from "../../../auth/context/AuthContext";
import { useRequests } from "../../hooks/useRequests";
import RequestsTable from "../components/RequestsTable";

const MANAGER_ROLES = ["admin", "director", "sales_manager"];

const SORT_FIELD_MAP = {
  lastActivityAt: "last_activity_at",
  createdAt: "created_at",
};

export default function RequestsPage() {
  const { user } = useAuth();
  const isManager = MANAGER_ROLES.includes(user?.roleCode);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const [sortModel, setSortModel] = useState([
    { field: "lastActivityAt", sort: "desc" },
  ]);

  const activeSort = sortModel[0];
  const filters = useMemo(
    () => ({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      sortBy: SORT_FIELD_MAP[activeSort?.field] || "last_activity_at",
      sortDir: activeSort?.sort || "desc",
    }),
    [paginationModel, activeSort],
  );

  const { data, isLoading, isFetching, refetch } = useRequests(filters);

  const handleSortModelChange = useCallback((nextModel) => {
    setSortModel(
      nextModel.length ? nextModel : [{ field: "lastActivityAt", sort: "desc" }],
    );
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      {/* عنوان الصفحة (سنضيف الفلاتر والأزرار فوق الجدول في الخطوات القادمة) */}
      <Stack
        direction="row"
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Box>
          <Typography variant="h4">سجل الطلبات</Typography>
          <Typography variant="body2" color="text.secondary">
            إجمالي الطلبات: {data?.totalCount ?? 0}
          </Typography>
        </Box>

        <Tooltip title="تحديث البيانات">
          <span>
            <IconButton onClick={() => refetch()} disabled={isFetching}>
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      {/* جدول الطلبات الاحترافي */}
      <RequestsTable
        rows={data?.items ?? []}
        rowCount={data?.totalCount ?? 0}
        loading={isLoading || isFetching}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={handleSortModelChange}
        isManager={isManager}
      />
    </Box>
  );
}
