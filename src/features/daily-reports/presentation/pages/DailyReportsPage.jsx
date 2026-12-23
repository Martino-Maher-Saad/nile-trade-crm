import { useCallback, useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../auth/context/AuthContext";
import MobilePagination from "../../../../shared/components/MobilePagination";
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

  const { data, isPending, isFetching } = useDailyReports(queryFilters);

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
        {isPending ? (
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
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <Card key={n} elevation={0} sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}>
                <CardContent sx={{ p: 2.25 }}>
                  <Stack spacing={1.5}>
                    <Skeleton variant="text" width="55%" height={26} />
                    <Skeleton variant="rounded" height={64} />
                    <Skeleton variant="rounded" height={64} />
                    <Skeleton variant="rounded" height={36} />
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Box>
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
                currentUserId={user?.id}
                onManage={setManagingReport}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* شريط الصفحات */}
      {totalCount > PAGE_SIZE && (
        <MobilePagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={totalCount}
          loading={isFetching}
          onPageChange={setPage}
        />
      )}

      <AddDailyReportDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={createMutation.mutateAsync}
        submitting={createMutation.isPending}
      />

      <ManageDailyReportDialog
        report={managingReport}
        canDelete={isAdminOrDirector}
        onClose={() => setManagingReport(null)}
        onUpdate={updateMutation.mutateAsync}
        onDelete={deleteMutation.mutateAsync}
        busy={updateMutation.isPending || deleteMutation.isPending}
      />
    </Box>
  );
}
