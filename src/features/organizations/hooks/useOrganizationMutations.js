import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import {
  createOrganization,
  updateOrganization,
} from "../data/organizationsRepo";

export function useOrganizationMutations({ onResetToDefault } = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["organizations"] });
    onResetToDefault?.();
  };

  const createMutation = useMutation({
    mutationFn: (form) => createOrganization(form, user?.id),
    onSuccess: handleSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, form }) => updateOrganization(id, form),
    onSuccess: handleSuccess,
  });

  return {
    createMutation,
    updateMutation,
  };
}
