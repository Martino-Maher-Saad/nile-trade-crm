import { supabase } from "../../../core/lib/supabaseClient";

export const signInWithEmail = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const fetchProfileDataById = async (userId) => {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
        id,
        full_name,
        phone,
        is_active,
        role:roles(
        id,
        code,
        name,
        role_permissions(permission:permissions(code))
        )
        `,
    )
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
};

export const signOutFromSupabase = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};
