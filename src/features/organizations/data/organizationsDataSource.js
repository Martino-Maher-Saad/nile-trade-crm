import { supabase } from "../../../core/lib/supabaseClient";

export const fetchOrganizations = async ({
  page = 0,
  pageSize = 25,
  normalizedQuery = "",
  governorateId = null,
  centerId = null,
} = {}) => {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("organizations")
    .select(
      "id, name, normalized_name, governorate_id, center_id, address, location_url, created_by, created_at",
      { count: "exact" },
    );

  if (governorateId) query = query.eq("governorate_id", governorateId);
  if (centerId) query = query.eq("center_id", centerId);
  if (normalizedQuery) {
    query = query.ilike("normalized_name", `%${normalizedQuery}%`);
  }

  const { data, error, count } = await query
    .order("id", { ascending: false })
    .range(from, to);

  if (error) throw error;

  return {
    rows: data ?? [],
    totalCount: count ?? 0,
  };
};

export const fetchAreaOrganizationsForCheck = async ({
  governorateId,
  centerId,
  normalizedQuery = "",
}) => {
  if (!governorateId || !centerId) return [];

  let query = supabase
    .from("organizations")
    .select(
      "id, name, normalized_name, governorate_id, center_id, address, location_url",
    )
    .eq("governorate_id", governorateId)
    .eq("center_id", centerId);

  if (normalizedQuery) {
    query = query.ilike("normalized_name", `%${normalizedQuery}%`);
  }

  const { data, error } = await query.order("name").limit(50);
  if (error) throw error;
  return data ?? [];
};

export const insertOrganization = async (payload) => {
  const { data, error } = await supabase
    .from("organizations")
    .insert(payload)
    .select("id")
    .single();

  if (error) throw error;
  return data;
};

export const updateOrganizationById = async (id, payload) => {
  const { data, error } = await supabase
    .from("organizations")
    .update(payload)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
  return data;
};
