import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchOyaLeads, updateOyaLead } from "../data/oyaLeadsDataSource";

export function useOyaLeads(filters) {
  return useQuery({
    queryKey: ["oya-leads", filters],
    queryFn: () => fetchOyaLeads(filters),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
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
