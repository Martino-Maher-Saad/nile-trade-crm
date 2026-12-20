import { supabase } from "../../../core/lib/supabaseClient";

export const insertLookupRow = async (table, payload) => {
  const { data, error } = await supabase
    .from(table)
    .insert(payload)
    .select("id")
    .single();

  if (error) throw error;
  return data;
};

export const updateLookupRow = async (table, id, payload) => {
  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
  return data;
};

export const fetchRolesList = async () => {
  const { data, error } = await supabase
    .from("roles")
    .select("id, code, name")
    .order("id");

  if (error) throw error;
  return data ?? [];
};

export const invokeAdminUsers = async (payload) => {
  const { data, error } = await supabase.functions.invoke("admin-users", {
    body: payload,
  });

  if (error) {
    let msg = error.message;
    try {
      const parsed = await error.context?.json?.();
      if (parsed?.error) msg = parsed.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(msg || "تعذر تنفيذ العملية");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
};

export const importExcelRequestsRpc = async ({
  rows,
  requestTypeId,
  stageId,
  countryId = null,
  governorateId = null,
}) => {
  const { data, error } = await supabase.rpc("import_excel_requests", {
    p_rows: rows,
    p_request_type_id: requestTypeId,
    p_stage_id: stageId,
    p_country_id: countryId || null,
    p_governorate_id: governorateId || null,
  });

  if (error) throw error;
  return data;
};

export const saveImportAliasesRpc = async ({
  employeeAliases = [],
  departmentAliases = [],
}) => {
  const { error } = await supabase.rpc("save_import_aliases", {
    p_employee_aliases: employeeAliases,
    p_department_aliases: departmentAliases,
  });

  if (error) throw error;
};
