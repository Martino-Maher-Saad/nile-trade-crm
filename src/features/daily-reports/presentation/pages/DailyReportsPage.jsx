import { useCallback, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../auth/context/AuthContext";
import { useDailyReports } from "../../hooks/useDailyReports";
import { useDailyReportMutations } from "../../hooks/useDailyReportMutations";
import DailyReportsFilterBar from "../components/DailyReportsFilterBar";
import DailyReportCard from "../components/DailyReportCard";
import AddDailyReportDialog from "../components/AddDailyReportDialog";
import ManageDailyReportDialog from "../components/ManageDailyReportDialog";

const ADMIN_ROLES = ["admin", "director"];
const PAGE_SIZE = 12;

const INITIAL_FILTERS = {
  reportDate: "",
  userId: "",
};

export default function DailyReportsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdminOrDirector = ADMIN_ROLES.includes(user?.roleCode);

  const [filterState, setFilterState] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [managingReport, setManagingReport] = useState(null);

  const queryFilters = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      reportDate: filterState.reportDate || null,
      userId: filterState.userId || null,
    }),
    [page, filterState],
  );

  const { data, isLoading, isFetching } = useDailyReports(queryFilters);

  const handleResetAll = useCallback(() => {
    setFilterState(INITIAL_FILTERS);
    setPage(0);
  }, []);

  const { createMutation, updateMutation, deleteMutation } =
    useDailyReportMutations({ onResetToDefault: handleResetAll });

  const handleFilterChange = useCallback((key, value) => {
    setFilterState((prev) => ({ ...prev, [key]: value }));
    setPage(0);
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["daily-reports", "list"] });
  }, [queryClient]);

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <DailyReportsFilterBar
        filters={filterState}
        onFilterChange={handleFilterChange}
        onReset={handleResetAll}
        onOpenAdd={() => setAddOpen(true)}
        onRefresh={handleRefresh}
        isFetching={isFetching}
        totalCount={totalCount}
        isAdminOrDirector={isAdminOrDirector}
      />

      {/* شبكة الكروت */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {isLoading ? (
          <Stack sx={{ py: 8, alignItems: "center" }}>
            <CircularProgress />
          </Stack>
        ) : items.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: "center",
              border: 1,
              borderColor: "divider",
              borderRadius: 3,
            }}
          >
            <Typography variant="body1" color="text.secondary">
              لا توجد تقارير يومية مطابقة للعرض
            </Typography>
          </Paper>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, 1fr)",
                xl: "repeat(3, 1fr)",
              },
              gap: 2,
            }}
          >
            {items.map((report) => (
              <DailyReportCard
                key={report.id}
                report={report}
                isAdminOrDirector={isAdminOrDirector}
                onManage={setManagingReport}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* شريط الصفحات */}
      {totalCount > PAGE_SIZE && (
        <Paper
          elevation={0}
          sx={{
            px: 2,
            py: 1,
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
            disabled={page === 0 || isFetching}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            السابق
          </Button>
          <Typography variant="caption" fontWeight={700} color="text.secondary">
            صفحة {page + 1} من {totalPages}
          </Typography>
          <Button
            size="small"
            disabled={page + 1 >= totalPages || isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            التالي
          </Button>
        </Paper>
      )}

      <AddDailyReportDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={createMutation.mutateAsync}
        submitting={createMutation.isPending}
      />

      <ManageDailyReportDialog
        report={managingReport}
        onClose={() => setManagingReport(null)}
        onUpdate={updateMutation.mutateAsync}
        onDelete={deleteMutation.mutateAsync}
        busy={updateMutation.isPending || deleteMutation.isPending}
      />
    </Box>
  );
}
