import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const DEMO_USERS = {
  admin: { id: 'u-admin-1', fullName: 'أحمد المنشاوي', role: 'admin', initials: 'أم' },
  sales_manager: { id: 'u-mgr-1', fullName: 'أحمد المنشاوي', role: 'sales_manager', initials: 'أم' },
  sales: { id: 'u-sales-1', fullName: 'م. كريم صلاح', role: 'sales', initials: 'كس' },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('crm_demo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((email) => {
    const nextUser = {
      ...DEMO_USERS.sales_manager,
      email,
    };
    localStorage.setItem('crm_demo_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('crm_demo_user');
    setUser(null);
  }, []);

  const switchRole = useCallback((roleCode) => {
    const nextUser = DEMO_USERS[roleCode] || DEMO_USERS.sales_manager;
    localStorage.setItem('crm_demo_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
      switchRole,
    }),
    [user, login, logout, switchRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
