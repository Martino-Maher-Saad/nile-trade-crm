import { useCallback, useMemo, useState } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useOrganizations } from "../../hooks/useOrganizations";
import { useOrganizationMutations } from "../../hooks/useOrganizationMutations";
import OrganizationsFilterBar from "../components/OrganizationsFilterBar";
import OrganizationsTable from "../components/OrganizationsTable";
import OrganizationsMobileList from "../components/OrganizationsMobileList";
import OrganizationFormDialog from "../components/OrganizationFormDialog";

const INITIAL_FILTERS = {
  query: "",
  governorateId: "",
  centerId: "",
};

export default function OrganizationsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [filterState, setFilterState] = useState(INITIAL_FILTERS);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 25,
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);

  const queryFilters = useMemo(
    () => ({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      query: filterState.query || "",
      governorateId: filterState.governorateId
        ? Number(filterState.governorateId)
        : null,
      centerId: filterState.centerId ? Number(filterState.centerId) : null,
    }),
    [paginationModel, filterState],
  );

  const { data, isLoading, isFetching } = useOrganizations(queryFilters);

  const handleResetAll = useCallback(() => {
    setFilterState(INITIAL_FILTERS);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  const { createMutation, updateMutation } = useOrganizationMutations({
    onResetToDefault: handleResetAll,
  });

  const handleFilterChange = useCallback((key, value) => {
    setFilterState((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "governorateId") next.centerId = "";
      return next;
    });
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["organizations", "list"] });
  }, [queryClient]);

  const handleOpenAdd = useCallback(() => {
    setEditingOrg(null);
    setDialogOpen(true);
  }, []);

  const handleOpenEdit = useCallback((org) => {
    setEditingOrg(org);
    setDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false);
    setEditingOrg(null);
  }, []);

  const handleSaveOrg = useCallback(
    async (form, orgId) => {
      if (orgId) {
        await updateMutation.mutateAsync({ id: orgId, form });
      } else {
        await createMutation.mutateAsync(form);
      }
    },
    [createMutation, updateMutation],
  );

  const handleViewRequests = useCallback(
    (org) => {
      navigate(
        `/requests?orgId=${org.id}&orgName=${encodeURIComponent(org.name)}`,
      );
    },
    [navigate],
  );

  return (
    <Box
      sx={{
        height: isMobile ? "auto" : "100%",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <OrganizationsFilterBar
        filters={filterState}
        onFilterChange={handleFilterChange}
        onReset={handleResetAll}
        onOpenAdd={handleOpenAdd}
        onRefresh={handleRefresh}
        isFetching={isFetching}
        totalCount={data?.totalCount ?? 0}
        isMobile={isMobile}
      />

      {isMobile ? (
        <OrganizationsMobileList
          rows={data?.items ?? []}
          rowCount={data?.totalCount ?? 0}
          loading={isLoading || isFetching}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          onEdit={handleOpenEdit}
          onViewRequests={handleViewRequests}
        />
      ) : (
        <OrganizationsTable
          rows={data?.items ?? []}
          rowCount={data?.totalCount ?? 0}
          loading={isLoading || isFetching}
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          onEdit={handleOpenEdit}
          onViewRequests={handleViewRequests}
        />
      )}

      <OrganizationFormDialog
        open={dialogOpen}
        editingOrg={editingOrg}
        onClose={handleCloseDialog}
        onSave={handleSaveOrg}
        saving={createMutation.isPending || updateMutation.isPending}
      />
    </Box>
  );
}
