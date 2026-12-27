/**
 * Returns the department IDs an employee belongs to OR manages.
 */
export function getEmployeeDepartmentIds(employee, departments = []) {
  if (!employee) return [];
  const ids = new Set();

  if (Array.isArray(employee.department_ids)) {
    for (const id of employee.department_ids) {
      if (id != null) ids.add(Number(id));
    }
  }
  if (employee.department_id != null) {
    ids.add(Number(employee.department_id));
  }
  for (const d of departments) {
    if (d.manager_id && d.manager_id === employee.id) {
      ids.add(Number(d.id));
    }
  }

  return [...ids];
}

/**
 * Filters employees to those belonging to or managing a department.
 * Always keeps `alwaysIncludeId` so MUI Select never receives an out-of-range value.
 */
export function filterEmployeesByDepartment(
  employees = [],
  departments = [],
  departmentId,
  alwaysIncludeId = null,
) {
  if (!departmentId) return employees;
  const deptNum = Number(departmentId);
  const dept = departments.find((d) => Number(d.id) === deptNum);

  const matched = employees.filter((emp) => {
    if (dept?.manager_id && emp.id === dept.manager_id) return true;
    if (Array.isArray(emp.department_ids) && emp.department_ids.includes(deptNum)) {
      return true;
    }
    return Number(emp.department_id) === deptNum;
  });

  if (matched.length === 0) return employees;

  if (alwaysIncludeId && !matched.some((e) => e.id === alwaysIncludeId)) {
    const extra = employees.find((e) => e.id === alwaysIncludeId);
    if (extra) return [extra, ...matched];
  }

  return matched;
}

/**
 * Filters departments to those an employee belongs to or manages.
 * Falls back to all departments if the employee has none (e.g. admin / director).
 */
export function filterDepartmentsByEmployee(
  departments = [],
  employees = [],
  employeeId,
  alwaysIncludeId = null,
) {
  if (!employeeId) return departments;
  const emp = employees.find((e) => e.id === employeeId);
  if (!emp) return departments;

  const deptIds = getEmployeeDepartmentIds(emp, departments);
  if (deptIds.length === 0) return departments;

  const matched = departments.filter((d) => deptIds.includes(Number(d.id)));
  if (matched.length === 0) return departments;

  if (alwaysIncludeId && !matched.some((d) => String(d.id) === String(alwaysIncludeId))) {
    const extra = departments.find((d) => String(d.id) === String(alwaysIncludeId));
    if (extra) return [extra, ...matched];
  }

  return matched;
}
