import { useCallback, useEffect, useState } from "react";
import api, { setUnauthorizedHandler } from "../services/api";
import { AuthContext } from "./authContext";

const readStoredToken = () => {
  const stored = localStorage.getItem("token");
  if (!stored || stored === "undefined" || stored === "null") {
    return null;
  }
  return stored;
};

const readStoredUser = () => {
  const raw = localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token: authToken, user: authUser } = response.data;

    localStorage.setItem("token", authToken);
    if (authUser) {
      localStorage.setItem("user", JSON.stringify(authUser));
      setUser(authUser);
    }
    setToken(authToken);

    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
