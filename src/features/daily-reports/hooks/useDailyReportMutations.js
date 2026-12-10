import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  editDailyReport,
  removeDailyReport,
  submitDailyReport,
} from "../data/dailyReportsRepo";

export function useDailyReportMutations({ onResetToDefault } = {}) {
  const queryClient = useQueryClient();

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["daily-reports", "list"] });
    onResetToDefault?.();
  };

  const createMutation = useMutation({
    mutationFn: submitDailyReport,
    onSuccess: handleSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: editDailyReport,
    onSuccess: handleSuccess,
  });

  const deleteMutation = useMutation({
    mutationFn: removeDailyReport,
    onSuccess: handleSuccess,
  });

  return {
    createMutation,
    updateMutation,
    deleteMutation,
  };
}
