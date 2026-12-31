import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useContext,
} from "react";
import { supabase } from "../../../core/lib/supabaseClient";
import { getUserProfile, loginUser, logoutUser } from "../data/authRepo";
import { clearAllDashboardCache } from "../../dashboard/utils/dashboardCache";
import { clearViewScopeStorage } from "../../../shared/context/ViewScopeContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await getUserProfile(session.user.id);
          setUser(profile);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        clearAllDashboardCache();
        clearViewScopeStorage();
        setUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    const profile = await loginUser(email, password);
    setUser(profile);
    return profile;
  }, []);

  const logout = useCallback(async () => {
    clearAllDashboardCache();
    clearViewScopeStorage();
    await logoutUser();
    setUser(null);
  }, []);

  const can = useCallback(
    (permCode) => Boolean(user?.permissions?.includes(permCode)),
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      can,
    }),
    [user, loading, login, logout, can],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
