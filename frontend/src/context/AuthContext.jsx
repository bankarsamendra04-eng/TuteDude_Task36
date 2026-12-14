import { useCallback, useEffect, useState } from "react";
import { useToast } from "../hooks/useToast";
import { fetchProtectedData, loginUser, registerUser } from "../services/api";
import { AuthContext } from "./authContextObject";

const TOKEN_STORAGE_KEY = "token";

const getStoredTokenInfo = () => {
  const localToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (localToken) {
    return { token: localToken, storageType: "local" };
  }
  const sessionToken = sessionStorage.getItem(TOKEN_STORAGE_KEY);
  if (sessionToken) {
    return { token: sessionToken, storageType: "session" };
  }
  return { token: null, storageType: null };
};

const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
};

export const AuthProvider = ({ children }) => {
  const initialStored = getStoredTokenInfo();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => initialStored.token);
  const [storageType, setStorageType] = useState(() => initialStored.storageType);
  const [expiresAt, setExpiresAt] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(initialStored.token));
  const { showError, showInfo } = useToast();

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const stored = getStoredTokenInfo();
      if (!stored.token) {
        if (isMounted) {
          setUser(null);
          setToken(null);
          setStorageType(null);
          setExpiresAt(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await fetchProtectedData(stored.token);
        if (isMounted) {
          setToken(stored.token);
          setStorageType(stored.storageType);
          setExpiresAt(data.expiresAt || null);
          setUser({
            id: data.userId,
            username: data.username,
          });
        }
      } catch (err) {
        clearStoredTokens();
        if (isMounted) {
          setToken(null);
          setStorageType(null);
          setExpiresAt(null);
          setUser(null);
          if (err.status === 401) {
            showError("Your session has expired. Please log in again.");
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [showError]);

  const login = useCallback(async (credentials, rememberMe = true) => {
    const data = await loginUser(credentials);
    clearStoredTokens();
    if (rememberMe) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setStorageType("local");
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setStorageType("session");
    }
    setToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (credentials) => {
    return registerUser(credentials);
  }, []);

  const logout = useCallback(
    (notify = true) => {
      clearStoredTokens();
      setToken(null);
      setStorageType(null);
      setExpiresAt(null);
      setUser(null);
      if (notify) {
        showInfo("You have been logged out.");
      }
    },
    [showInfo]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        storageType,
        expiresAt,
        setExpiresAt,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
