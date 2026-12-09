import { useQuery } from "@tanstack/react-query";
import { fetchAllLokkups } from "./lookupsDataSource";

export function useLookups() {
  return useQuery({
    queryKey: ["lookups"],
    queryFn: fetchAllLokkups,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
