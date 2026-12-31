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
import { useViewScope } from "../../../../shared/context/ViewScopeContext";
import { useRequestScope } from "../../../requests/hooks/useRequests";
import MobilePagination from "../../../../shared/components/MobilePagination";
import { useDailyReports } from "../../hooks/useDailyReports";
import { useDailyReportMutations } from "../../hooks/useDailyReportMutations";
import DailyReportsFilterBar from "../components/DailyReportsFilterBar";
import DailyReportCard from "../components/DailyReportCard";
import AddDailyReportDialog from "../components/AddDailyReportDialog";
import ManageDailyReportDialog from "../components/ManageDailyReportDialog";

const PAGE_SIZE = 31;

const getTodayCairo = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getCurrentMonthStartCairo = () => {
  const today = getTodayCairo();
  return `${today.slice(0, 7)}-01`;
};

const roundOne = (n) => Math.round(n * 10) / 10;

const INITIAL_FILTERS = {
  reportDate: "",
  userId: "",
};

function MonthKpiCard({ label, value, sub, color = "primary.main" }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 1.5,
        border: 1,
        borderColor: "divider",
        borderRadius: 2.5,
        textAlign: "center",
      }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={700}>
        {label}
      </Typography>
      <Typography variant="h6" fontWeight={800} color={color}>
        {value}
      </Typography>
      {sub && (
        <Typography variant="caption" color="text.secondary" display="block">
          {sub}
        </Typography>
      )}
    </Paper>
  );
}

export default function DailyReportsPage() {
  const { user } = useAuth();
  const scope = useRequestScope();
  const { viewScope, setViewScope } = useViewScope();
  const queryClient = useQueryClient();
  const isAdminOnly = user?.roleCode === "admin";
  const showEmployeeName = scope.canToggleScope && viewScope === "all";

  const [viewMode, setViewMode] = useState("today"); // today | month
  const [filterState, setFilterState] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [managingReport, setManagingReport] = useState(null);

  const todayStr = getTodayCairo();
  const monthStartStr = getCurrentMonthStartCairo();

  const queryFilters = useMemo(() => {
    const base = {
      page,
      pageSize: PAGE_SIZE,
      userId: filterState.userId || null,
    };

    if (filterState.reportDate) {
      return {
        ...base,
        reportDate: filterState.reportDate,
        dateFrom: null,
        dateTo: null,
      };
    }

    if (viewMode === "month") {
      return {
        ...base,
        reportDate: null,
        dateFrom: monthStartStr,
        dateTo: todayStr,
      };
    }

    return {
      ...base,
      reportDate: todayStr,
      dateFrom: null,
      dateTo: null,
    };
  }, [page, filterState, viewMode, todayStr, monthStartStr]);

  const { data, isPending, isFetching } = useDailyReports(queryFilters);

  const handleResetAll = useCallback(() => {
    setFilterState(INITIAL_FILTERS);
    setViewMode("today");
    setPage(0);
  }, []);

  const handleToggleViewMode = useCallback(() => {
    setFilterState((prev) => ({ ...prev, reportDate: "" }));
    setViewMode((prev) => (prev === "today" ? "month" : "today"));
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

  // حساب مؤشرات KPI للشهر الحالي بالكامل في المتصفح
  const monthKpi = useMemo(() => {
    if (viewMode !== "month" || filterState.reportDate || items.length === 0) {
      return null;
    }

    let sysDays = 0;
    let totalSysHours = 0;
    let totalSysActions = 0;
    let manualDays = 0;
    let totalManualHours = 0;
    let totalManualItems = 0;

    for (const r of items) {
      const actions = r.systemSummary?.totalActions || 0;
      const hours = r.systemSummary?.spanHours || 0;
      if (actions > 0) {
        sysDays += 1;
        totalSysHours += hours;
        totalSysActions += actions;
      }
      if (r.items?.length > 0) {
        manualDays += 1;
        totalManualHours += r.totalHours || 0;
        totalManualItems += r.items.length;
      }
    }

    totalSysHours = roundOne(totalSysHours);
    totalManualHours = roundOne(totalManualHours);

    return {
      totalReports: items.length,
      sysDays,
      totalSysHours,
      avgSysHoursPerDay:
        sysDays > 0 ? roundOne(totalSysHours / sysDays) : 0,
      totalSysActions,
      avgMinutesPerAction:
        totalSysActions > 0 && totalSysHours > 0
          ? roundOne((totalSysHours * 60) / totalSysActions)
          : 0,
      manualDays,
      totalManualHours,
      totalManualItems,
    };
  }, [viewMode, filterState.reportDate, items]);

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
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        onFilterChange={handleFilterChange}
        onReset={handleResetAll}
        onOpenAdd={() => setAddOpen(true)}
        onRefresh={handleRefresh}
        isFetching={isFetching}
        totalCount={totalCount}
        canToggleScope={scope.canToggleScope}
        isTopManager={scope.isTopManager}
        viewScope={viewScope}
        onToggleScope={() => {
          setViewScope(viewScope === "all" ? "mine" : "all");
          setFilterState((prev) => ({ ...prev, userId: "" }));
          setPage(0);
        }}
        employeeOptions={scope.allowedEmployees}
      />

      {/* ملخص KPI للشهر الحالي (محسوب في المتصفح) */}
      {monthKpi && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 1.25,
          }}
        >
          <MonthKpiCard
            label="أيام التقارير"
            value={monthKpi.totalReports}
            sub={`تلقائي: ${monthKpi.sysDays} | يدوي: ${monthKpi.manualDays}`}
            color="primary.main"
          />
          <MonthKpiCard
            label="إجمالي ساعات السيستم"
            value={`${monthKpi.totalSysHours} س`}
            sub={`متوسط: ${monthKpi.avgSysHoursPerDay} س/يوم`}
            color="info.main"
          />
          <MonthKpiCard
            label="إجمالي الحركات"
            value={monthKpi.totalSysActions}
            sub={
              monthKpi.avgMinutesPerAction > 0
                ? `متوسط: ${monthKpi.avgMinutesPerAction} د/حركة`
                : "—"
            }
            color="secondary.main"
          />
          <MonthKpiCard
            label="إجمالي الساعات اليدوية"
            value={`${monthKpi.totalManualHours} س`}
            sub={`عدد البنود: ${monthKpi.totalManualItems}`}
            color="success.main"
          />
        </Box>
      )}

      {/* شبكة الكروت */}
      <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {isPending ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "repeat(2, 1fr)",
              },
              gap: 2,
            }}
          >
            {[1, 2, 3, 4].map((n) => (
              <Card
                key={n}
                elevation={0}
                sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
              >
                <CardContent sx={{ p: 2.5 }}>
                  <Stack spacing={1.5}>
                    <Skeleton variant="text" width="55%" height={30} />
                    <Skeleton variant="rounded" height={64} />
                    <Skeleton variant="rounded" height={80} />
                    <Skeleton variant="rounded" height={40} />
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
              {viewMode === "today" && !filterState.reportDate
                ? "لا توجد تقارير مسجلة لليوم حتى الآن"
                : "لا توجد تقارير يومية مطابقة للعرض"}
            </Typography>
          </Paper>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "repeat(2, 1fr)",
              },
              gap: 2,
            }}
          >
            {items.map((report) => (
              <DailyReportCard
                key={report.id}
                report={report}
                isAdminOnly={isAdminOnly}
                showEmployeeName={showEmployeeName}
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
        canDelete={isAdminOnly}
        onClose={() => setManagingReport(null)}
        onUpdate={updateMutation.mutateAsync}
        onDelete={deleteMutation.mutateAsync}
        busy={updateMutation.isPending || deleteMutation.isPending}
      />
    </Box>
  );
}
