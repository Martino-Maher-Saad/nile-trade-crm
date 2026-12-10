import { useQuery } from "@tanstack/react-query";
import { fetchAllLookups } from "./lookupsDataSource";

export function useLookups() {
  return useQuery({
    queryKey: ["lookups"],
    queryFn: fetchAllLookups,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
