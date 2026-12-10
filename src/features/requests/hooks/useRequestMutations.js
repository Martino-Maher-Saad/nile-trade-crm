import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cloneRequests,
  createRequest,
  deleteRequests,
  transferRequests,
  updateRequest,
} from "../data/requestsRepo";

export function useRequestMutations({ onResetToDefault } = {}) {
  const queryClient = useQueryClient();

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
    onResetToDefault?.();
  };

  const createMutation = useMutation({
    mutationFn: createRequest,
    onSuccess: handleSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: updateRequest,
    onSuccess: handleSuccess,
  });

  const transferMutation = useMutation({
    mutationFn: ({ ids, targetUserId }) => transferRequests(ids, targetUserId),
    onSuccess: handleSuccess,
  });

  const cloneMutation = useMutation({
    mutationFn: ({ ids, targetUserId }) => cloneRequests(ids, targetUserId),
    onSuccess: handleSuccess,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRequests,
    onSuccess: handleSuccess,
  });

  return {
    createMutation,
    updateMutation,
    transferMutation,
    cloneMutation,
    deleteMutation,
  };
}
