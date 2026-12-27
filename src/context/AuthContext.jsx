import { useCallback, useEffect, useState } from "react";
import {
  apiRequest,
  getStoredToken,
  registerUnauthorizedHandler,
  setStoredToken,
} from "../api/client";
import { AuthContext } from "./useAuth";

const DARK_MODE_KEY = "teamflow_dark_mode";

function loadDarkMode() {
  try {
    const raw = localStorage.getItem(DARK_MODE_KEY);
    return raw ? JSON.parse(raw) : false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()));
  const [darkMode, setDarkMode] = useState(loadDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(DARK_MODE_KEY, JSON.stringify(darkMode));
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const clearSession = useCallback(() => {
    setStoredToken("");
    setCurrentUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(clearSession);
    return () => registerUnauthorizedHandler(null);
  }, [clearSession]);

  // Verify existing JWT with backend on initial mount
  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    apiRequest("/auth/me")
      .then((res) => {
        if (!cancelled) {
          setCurrentUser(res.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = async (email, password) => {
    try {
      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(res.token);
      setCurrentUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const register = async ({ name, email, password, title, department, location }) => {
    try {
      const res = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, title, department, location }),
      });
      setStoredToken(res.token);
      setCurrentUser(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await apiRequest("/auth/logout", { method: "POST" });
      }
    } catch {
      // ignore network error on logout
    } finally {
      clearSession();
    }
  };

  const refreshMe = async () => {
    try {
      const res = await apiRequest("/auth/me");
      setCurrentUser(res.user);
    } catch {
      // handled by apiRequest if 401
    }
  };

  const permissions = currentUser?.permissions || [];
  const hasPermission = (permission) => permissions.includes(permission);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        isAuthenticated: Boolean(currentUser),
        permissions,
        hasPermission,
        login,
        register,
        logout,
        refreshMe,
        darkMode,
        toggleDarkMode: () => setDarkMode((prev) => !prev),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
