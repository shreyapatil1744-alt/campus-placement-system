// File: AuthContext.jsx
// Purpose: Provides React authentication context for Student, Admin, and Company accounts.
// Important functionality:
//   - Persists the backend-issued JWT token and user profile in localStorage for subsequent API operations.
//   - Exposes login(), register() (unified endpoint with role), and logout() across the application.
/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useState } from "react";
import { apiRequest, clearToken, getToken, setToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch {
      return null;
    }
  });

  const storeSession = (result) => {
    const receivedToken = result?.token || result?.data?.token;
    const sessionUser = result?.user || result?.data?.user;

    if (receivedToken) {
      setToken(receivedToken);
      setTokenState(receivedToken);
    }

    if (sessionUser) {
      localStorage.setItem("user", JSON.stringify(sessionUser));
      setUser(sessionUser);
    }

    return { token: receivedToken, user: sessionUser };
  };

  const login = async (email, password) => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    const { token: receivedToken, user: loggedUser } = storeSession(result);

    if (!receivedToken || !loggedUser) {
      throw new Error("Invalid login response. Check authController.js");
    }

    return result;
  };

  const register = async (form) => {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(form)
    });

    storeSession(result);
    return result;
  };

  const logout = async () => {
    try {
      if (getToken()) {
        await apiRequest("/auth/logout", { method: "POST" });
      }
    } catch {
      // Ignore logout network/expired-token errors and still clear local session
    } finally {
      clearToken();
      localStorage.removeItem("user");
      setTokenState(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
