import { supabase } from "../../core/lib/supabaseClient";

export const fetchAllLookups = async () => {
  const [
    countryRes,
    govRes,
    centerRes,
    typeRes,
    stageRes,
    empRes,
    activityRes,
    deptRes,
    empDeptRes,
    sourceRes,
  ] = await Promise.all([
    supabase.from("countries").select("id, name_ar").order("id"),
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
      .select("id, full_name, department_id, aliases")
      .eq("is_active", true)
      .order("full_name"),
    supabase.from("report_activity_types").select("id, name_ar").order("id"),
    supabase
      .from("departments")
      .select("id, name_ar, manager_id, aliases")
      .order("id"),
    supabase.from("employee_departments").select("user_id, department_id"),
    supabase.from("request_sources").select("id, code, name_ar").order("id"),
  ]);

  if (countryRes.error) throw countryRes.error;
  if (govRes.error) throw govRes.error;
  if (centerRes.error) throw centerRes.error;
  if (typeRes.error) throw typeRes.error;
  if (stageRes.error) throw stageRes.error;
  if (empRes.error) throw empRes.error;
  if (activityRes.error) throw activityRes.error;
  if (deptRes.error) throw deptRes.error;
  if (empDeptRes.error) throw empDeptRes.error;
  if (sourceRes.error) throw sourceRes.error;

  const empDeptMap = new Map();
  for (const row of empDeptRes.data ?? []) {
    if (!empDeptMap.has(row.user_id)) empDeptMap.set(row.user_id, []);
    empDeptMap.get(row.user_id).push(row.department_id);
  }

  const employees = (empRes.data ?? []).map((emp) => {
    const linked = empDeptMap.get(emp.id) ?? [];
    const department_ids =
      linked.length > 0 ? linked : emp.department_id ? [emp.department_id] : [];
    return { ...emp, department_ids };
  });

  return {
    countries: countryRes.data,
    governorates: govRes.data,
    centers: centerRes.data,
    requestTypes: typeRes.data,
    requestStages: stageRes.data,
    employees,
    reportActivityTypes: activityRes.data,
    departments: deptRes.data,
    requestSources: sourceRes.data,
  };
};
