import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchOyaLeads, updateOyaLead } from "../data/oyaLeadsDataSource";

export function useOyaLeads(
  filters = {
    resultFilter: "all",
    claimFilter: "all",
    conversionFilter: "all",
  },
) {
  return useQuery({
    queryKey: ["oya-leads", filters],
    queryFn: () => fetchOyaLeads(filters),
    staleTime: 1000 * 60 * 2,
  });
}

export function useUpdateOyaLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ externalId, patch }) => updateOyaLead(externalId, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["oya-leads"] });
    },
  });
}
