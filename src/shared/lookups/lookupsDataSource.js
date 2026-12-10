import { supabase } from "../../core/lib/supabaseClient";

export const fetchAllLookups = async () => {
  const [govRes, centerRes, typeRes, stageRes, empRes, activityRes] =
    await Promise.all([
      supabase.from("governorates").select("id, name_ar").order("id"),
      supabase
        .from("centers")
        .select("id, governorate_id, name_ar")
        .order("id"),
      supabase
        .from("request_types")
        .select("id, code, name_ar, prefix")
        .order("id"),
      supabase
        .from("request_stages")
        .select("id, request_type_id, code, name_ar, sort_order, is_terminal")
        .order("sort_order"),
      supabase
        .from("profiles")
        .select("id, full_name")
        .eq("is_active", true)
        .order("full_name"),
      supabase
        .from("report_activity_types")
        .select("id, name_ar")
        .order("id"),
    ]);

  if (govRes.error) throw govRes.error;
  if (centerRes.error) throw centerRes.error;
  if (typeRes.error) throw typeRes.error;
  if (stageRes.error) throw stageRes.error;
  if (empRes.error) throw empRes.error;
  if (activityRes.error) throw activityRes.error;

  return {
    governorates: govRes.data,
    centers: centerRes.data,
    requestTypes: typeRes.data,
    requestStages: stageRes.data,
    employees: empRes.data,
    reportActivityTypes: activityRes.data,
  };
};
