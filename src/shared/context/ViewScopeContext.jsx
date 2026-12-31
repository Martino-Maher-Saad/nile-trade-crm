import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../../features/auth/context/AuthContext";

const STORAGE_PREFIX = "nile_view_scope_v1:";
const ViewScopeContext = createContext(null);

const readSavedScope = (userId) => {
  if (!userId) return "mine";
  try {
    const val = sessionStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    return val === "all" ? "all" : "mine";
  } catch {
    return "mine";
  }
};

export const clearViewScopeStorage = () => {
  try {
    const keysToDelete = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) keysToDelete.push(k);
    }
    for (const k of keysToDelete) {
      sessionStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
};

export function ViewScopeProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || "";
  const [viewScope, setViewScopeState] = useState(() => readSavedScope(userId));

  useEffect(() => {
    setViewScopeState(readSavedScope(userId));
  }, [userId]);

  const setViewScope = useCallback(
    (next) => {
      const resolved = next === "all" ? "all" : "mine";
      setViewScopeState(resolved);
      if (!userId) return;
      try {
        sessionStorage.setItem(`${STORAGE_PREFIX}${userId}`, resolved);
      } catch {
        // Ignore storage errors
      }
    },
    [userId],
  );

  const toggleViewScope = useCallback(() => {
    setViewScopeState((prev) => {
      const next = prev === "all" ? "mine" : "all";
      if (userId) {
        try {
          sessionStorage.setItem(`${STORAGE_PREFIX}${userId}`, next);
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  }, [userId]);

  const value = useMemo(
    () => ({ viewScope, setViewScope, toggleViewScope }),
    [viewScope, setViewScope, toggleViewScope],
  );

  return (
    <ViewScopeContext.Provider value={value}>
      {children}
    </ViewScopeContext.Provider>
  );
}

export function useViewScope() {
  const ctx = useContext(ViewScopeContext);
  if (!ctx) {
    throw new Error("useViewScope must be used inside ViewScopeProvider");
  }
  return ctx;
}
