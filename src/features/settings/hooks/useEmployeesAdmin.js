import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchRolesList, invokeAdminUsers } from "../data/settingsDataSource";

export function useEmployeesAdmin() {
  const queryClient = useQueryClient();

  const employeesQuery = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => invokeAdminUsers({ action: "list" }),
    staleTime: 1000 * 60 * 5,
  });

  const rolesQuery = useQuery({
    queryKey: ["admin", "roles"],
    queryFn: fetchRolesList,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "employees"] });
    queryClient.invalidateQueries({ queryKey: ["lookups"] });
  };

  const createMutation = useMutation({
    mutationFn: (payload) => invokeAdminUsers({ action: "create", ...payload }),
    onSuccess: handleSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => invokeAdminUsers({ action: "update", ...payload }),
    onSuccess: handleSuccess,
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (payload) =>
      invokeAdminUsers({ action: "reset_password", ...payload }),
  });

  const deleteMutation = useMutation({
    mutationFn: (payload) => invokeAdminUsers({ action: "delete", ...payload }),
    onSuccess: handleSuccess,
  });

  return {
    employees: employeesQuery.data?.items ?? [],
    isLoading: employeesQuery.isPending,
    isFetching: employeesQuery.isFetching,
    error: employeesQuery.error,
    refetch: employeesQuery.refetch,
    roles: rolesQuery.data ?? [],
    createMutation,
    updateMutation,
    resetPasswordMutation,
    deleteMutation,
  };
}
