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
