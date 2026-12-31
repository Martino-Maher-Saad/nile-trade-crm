import { useCallback, useMemo, useState } from "react";
import { Box, Chip, Stack } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useIsMobile } from "../../../../shared/hooks/useIsMobile";
import { useViewScope } from "../../../../shared/context/ViewScopeContext";
import { useAuth } from "../../../auth/context/AuthContext";
import { useTaskCounts } from "../../../reminders/hooks/useTaskCounts";
import { useRequests, useRequestScope } from "../../hooks/useRequests";
import { useRequestMutations } from "../../hooks/useRequestMutations";
import RequestsTable from "../components/RequestsTable";
import RequestsMobileList from "../components/RequestsMobileList";
import RequestsFilterBar from "../components/RequestsFilterBar";
import RequestsBulkBar from "../components/RequestsBulkBar";
import AddRequestDialog from "../components/AddRequestDialog";
import RequestDetailsDrawer from "../components/RequestDetailsDrawer";
import ReminderDialog from "../components/ReminderDialog";

const SORT_FIELD_MAP = {
  lastActivityAt: "last_activity_at",
  createdAt: "created_at",
};

const SEARCH_MODE_LABELS = {
  phone: "رقم العميل",
  leadName: "اسم العميل",
  orgName: "اسم المؤسسة",
};

const INITIAL_FILTERS = {
  requestId: "",
  leadPhone: "",
  requestTypeId: "",
  stageId: "",
  countryId: "",
  governorateId: "",
  centerId: "",
  organization: null,
  departmentId: "",
  sourceId: "",
  dateField: "created_at",
  dateFrom: "",
  dateTo: "",
  primaryRequest: "",
  assignedTo: "",
};

export default function RequestsPage() {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { user, can } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("q") || "";
  const searchMode = searchParams.get("mode") || "phone";
  const urlOrgId = searchParams.get("orgId");
  const urlOrgName = searchParams.get("orgName");

  const scope = useRequestScope();
  const { viewScope, setViewScope } = useViewScope();
  const canCreate = can("requests.create");
  // التحويل/النسخ من موظف لموظف مسموح لكل مدير قسم أو أعلى (حتى لو دوره sales)
  const canTransfer = scope.canToggleScope;
  const canDelete = can("requests.delete");
  const canSelectRows = canTransfer || canDelete;
  const canViewAll = scope.canToggleScope && viewScope === "all";

  const countScope = useMemo(() => {
    if (!scope.canToggleScope || viewScope === "mine") {
      return { assignedTo: user?.id || null, departmentIds: null, orScope: null };
    }
    if (scope.isTopManager) {
      return { assignedTo: null, departmentIds: null, orScope: null };
    }
    return {
      assignedTo: null,
      departmentIds: null,
      orScope: {
        userId: user?.id || null,
        departmentIds: scope.managedDepartmentIds,
      },
    };
  }, [scope, viewScope, user?.id]);

  const { data: taskCounts } = useTaskCounts(countScope);

  const [filterState, setFilterState] = useState(INITIAL_FILTERS);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });
  const [sortModel, setSortModel] = useState([
    { field: "lastActivityAt", sort: "desc" },
  ]);

  const [selectedIds, setSelectedIds] = useState([]);
  const [addOpen, setAddOpen] = useState(false);
  const [activeRequest, setActiveRequest] = useState(null);
  const [reminderRequest, setReminderRequest] = useState(null);

  const activeSort = sortModel[0] || { field: "lastActivityAt", sort: "desc" };
  const sortValue = `${activeSort.field}:${activeSort.sort}`;

  const activeOrg =
    filterState.organization ||
    (urlOrgId ? { id: Number(urlOrgId), name: urlOrgName || `#${urlOrgId}` } : null);

  const queryFilters = useMemo(
    () => ({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      sortBy: SORT_FIELD_MAP[activeSort.field] || "last_activity_at",
      sortDir: activeSort.sort || "desc",
      leadPhone: filterState.leadPhone || null,
      requestTypeId: filterState.requestTypeId
        ? Number(filterState.requestTypeId)
        : null,
      stageId: filterState.stageId ? Number(filterState.stageId) : null,
      countryId: filterState.countryId ? Number(filterState.countryId) : null,
      governorateId: filterState.governorateId
        ? Number(filterState.governorateId)
        : null,
      centerId: filterState.centerId ? Number(filterState.centerId) : null,
      organizationId: activeOrg?.id || null,
      departmentId:
        filterState.departmentId && filterState.departmentId !== "__none__"
          ? Number(filterState.departmentId)
          : null,
      onlyWithoutDepartment: filterState.departmentId === "__none__",
      sourceId: filterState.sourceId ? Number(filterState.sourceId) : null,
      requestId: filterState.requestId ? Number(filterState.requestId) : null,
      dateField: filterState.dateField || "created_at",
      dateFrom: filterState.dateFrom || null,
      dateTo: filterState.dateTo || null,
      primaryRequest: filterState.primaryRequest || null,
      assignedTo: filterState.assignedTo || null,
      viewScope,
      searchQuery: searchQuery || null,
      searchMode: searchQuery ? searchMode : null,
      isGlobalSearch: Boolean(searchQuery),
    }),
    [
      paginationModel,
      activeSort,
      filterState,
      activeOrg,
      viewScope,
      searchQuery,
      searchMode,
    ],
  );

  const { data, isPending, isFetching } = useRequests(queryFilters);

  const handleResetFiltersOnly = useCallback(() => {
    setFilterState(INITIAL_FILTERS);
    if (searchQuery || urlOrgId) setSearchParams({});
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    setSortModel([{ field: "lastActivityAt", sort: "desc" }]);
    setSelectedIds([]);
  }, [searchQuery, urlOrgId, setSearchParams]);

  const handleResetAll = useCallback(() => {
    setFilterState(INITIAL_FILTERS);
    if (searchQuery || urlOrgId) setSearchParams({});
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    setSortModel([{ field: "lastActivityAt", sort: "desc" }]);
    setSelectedIds([]);
  }, [searchQuery, urlOrgId, setSearchParams]);

  const handleViewScopeChange = useCallback(
    (nextScope) => {
      setViewScope(nextScope);
      setFilterState((prev) => ({
        ...prev,
        assignedTo: "",
        departmentId: "",
      }));
      setPaginationModel((prev) => ({ ...prev, page: 0 }));
      setSelectedIds([]);
    },
    [setViewScope],
  );

  const {
    createMutation,
    updateMutation,
    transferMutation,
    transferToDepartmentMutation,
    cloneMutation,
    deleteMutation,
  } = useRequestMutations({ onResetToDefault: handleResetFiltersOnly });

  const handleFilterChange = useCallback(
    (key, value) => {
      if (key === "organization" && !value && urlOrgId) {
        setSearchParams({});
      }
      setFilterState((prev) => {
        const next = { ...prev, [key]: value };
        if (key === "requestTypeId") next.stageId = "";
        if (key === "governorateId") next.centerId = "";
        return next;
      });
      setPaginationModel((prev) => ({ ...prev, page: 0 }));
    },
    [urlOrgId, setSearchParams],
  );

  const handleSortModelChange = useCallback((nextModel) => {
    setSortModel(
      nextModel.length ? nextModel : [{ field: "lastActivityAt", sort: "desc" }],
    );
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleSortSelectChange = useCallback((val) => {
    const [field, sort] = val.split(":");
    setSortModel([{ field, sort }]);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
  }, [queryClient]);

  const bulkBusy =
    transferMutation.isPending ||
    transferToDepartmentMutation.isPending ||
    cloneMutation.isPending ||
    deleteMutation.isPending;

  return (
    <Box
      sx={{
        height: isMobile ? "auto" : "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Stack
        direction="row"
        spacing={0.75}
        sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}
      >
        <Chip
          clickable
          size="small"
          color={taskCounts?.overdueRequests > 0 ? "error" : "default"}
          variant={taskCounts?.overdueRequests > 0 ? "filled" : "outlined"}
          label={`طلبات متأخرة: ${taskCounts?.overdueRequests ?? 0}`}
          onClick={() => navigate("/reminders?tab=overdue")}
        />
        <Chip
          clickable
          size="small"
          color={taskCounts?.overdueReminders > 0 ? "error" : "default"}
          variant="outlined"
          label={`تذكيرات متأخرة: ${taskCounts?.overdueReminders ?? 0}`}
          onClick={() => navigate("/reminders?tab=scheduled&status=overdue")}
        />
        <Chip
          clickable
          size="small"
          color={taskCounts?.todayReminders > 0 ? "warning" : "default"}
          variant="outlined"
          label={`تذكيرات اليوم: ${taskCounts?.todayReminders ?? 0}`}
          onClick={() => navigate("/reminders?tab=scheduled&status=today")}
        />
      </Stack>

      <RequestsFilterBar
        filters={{ ...filterState, organization: activeOrg }}
        onFilterChange={handleFilterChange}
        onReset={handleResetAll}
        sortValue={sortValue}
        onSortChange={handleSortSelectChange}
        canViewAll={canViewAll}
        scope={scope}
        viewScope={viewScope}
        onViewScopeChange={handleViewScopeChange}
        canCreate={canCreate}
        onOpenAdd={() => setAddOpen(true)}
        onRefresh={handleRefresh}
        isFetching={isFetching}
        totalCount={data?.totalCount ?? 0}
        searchQuery={searchQuery}
        searchModeLabel={SEARCH_MODE_LABELS[searchMode] || "بحث"}
        onClearGlobalSearch={() => setSearchParams({})}
        isMobile={isMobile}
      />

      <RequestsBulkBar
        selectedIds={selectedIds}
        canTransfer={canTransfer}
        canTransferDepartment={scope.isTopManager}
        canDelete={canDelete}
        allowedEmployees={scope.allowedEmployees}
        allowedDepartments={scope.allowedDepartments}
        onTransfer={transferMutation.mutateAsync}
        onTransferToDepartment={transferToDepartmentMutation.mutateAsync}
        onClone={cloneMutation.mutateAsync}
        onDelete={deleteMutation.mutateAsync}
        busy={bulkBusy}
      />

      {isMobile ? (
        <RequestsMobileList
          rows={data?.items ?? []}
          rowCount={data?.totalCount ?? 0}
          loading={isPending || isFetching}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          canSelectRows={canSelectRows}
          selectedIds={selectedIds}
          onSelectedIdsChange={setSelectedIds}
          onOpenDetails={setActiveRequest}
          onOpenReminder={setReminderRequest}
        />
      ) : (
        <RequestsTable
          rows={data?.items ?? []}
          rowCount={data?.totalCount ?? 0}
          loading={isPending || isFetching}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          sortModel={sortModel}
          onSortModelChange={handleSortModelChange}
          canSelectRows={canSelectRows}
          onSelectedIdsChange={setSelectedIds}
          onOpenDetails={setActiveRequest}
          onOpenReminder={setReminderRequest}
        />
      )}

      <AddRequestDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={createMutation.mutateAsync}
        submitting={createMutation.isPending}
      />

      <RequestDetailsDrawer
        request={activeRequest}
        onClose={() => setActiveRequest(null)}
        onSave={updateMutation.mutateAsync}
        saving={updateMutation.isPending}
      />

      <ReminderDialog
        request={reminderRequest}
        canAssignOthers={scope.canToggleScope}
        employeeOptions={scope.allowedEmployees}
        onClose={() => setReminderRequest(null)}
      />
    </Box>
  );
}
