import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cloneRequests,
  createRequest,
  deleteRequests,
  transferRequests,
  transferRequestsToDepartment,
  updateRequest,
} from "../data/requestsRepo";

export function useRequestMutations({ onResetToDefault } = {}) {
  const queryClient = useQueryClient();

  const handleKeepViewSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
    queryClient.invalidateQueries({ queryKey: ["reminders"] });
  };

  const handleBulkSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
    queryClient.invalidateQueries({ queryKey: ["reminders"] });
    onResetToDefault?.();
  };

  const createMutation = useMutation({
    mutationFn: createRequest,
    onSuccess: handleKeepViewSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: updateRequest,
    onSuccess: handleKeepViewSuccess,
  });

  const transferMutation = useMutation({
    mutationFn: ({ ids, targetUserId }) => transferRequests(ids, targetUserId),
    onSuccess: handleBulkSuccess,
  });

  const transferToDepartmentMutation = useMutation({
    mutationFn: ({ ids, departmentId, targetUserId }) =>
      transferRequestsToDepartment(ids, departmentId, targetUserId),
    onSuccess: handleBulkSuccess,
  });

  const cloneMutation = useMutation({
    mutationFn: ({ ids, targetUserId }) => cloneRequests(ids, targetUserId),
    onSuccess: handleBulkSuccess,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRequests,
    onSuccess: handleBulkSuccess,
  });

  return {
    createMutation,
    updateMutation,
    transferMutation,
    transferToDepartmentMutation,
    cloneMutation,
    deleteMutation,
  };
}
