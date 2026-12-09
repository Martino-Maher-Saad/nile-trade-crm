export const mapProfileToUser = (row) => {
  if (!row) return null;
  const permissions =
    row.role?.role_permissions
      ?.map((rp) => rp.permission?.code)
      .filter(Boolean) || [];

  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    isActive: row.is_active,
    roleId: row.role.id,
    roleCode: row.role.code,
    permissions,
  };
};
