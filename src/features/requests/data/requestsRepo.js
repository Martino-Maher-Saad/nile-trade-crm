import { fetchRequests } from "./requestsDataSource";
import { buildLookupsMaps, mapRequestRow } from "./requestsMapper";

export const getRequests = async (filters, lookups) => {
  const { rows, totalCount } = await fetchRequests(filters);
  const maps = buildLookupsMaps(lookups);

  return {
    items: rows.map((row) => mapRequestRow(row, maps)),
    totalCount,
  };
};
