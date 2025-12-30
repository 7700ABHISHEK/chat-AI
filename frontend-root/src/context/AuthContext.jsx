import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setToken, clearToken, getToken } from "../api/http";

const AuthContext = createContext(null);

function pickAuthPayload(res) {
  // Handle the proper backend response format:
  // { success: true, message: "...", data: { token, user } }
  const data = res?.data ?? {};
  return {
    token: data?.token,
    user: data?.user,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadMe() {
    try {
      const t = getToken();
      if (!t) {
        setUser(null);
        return;
      }
      const res = await api.me();
      const { user } = pickAuthPayload(res);
      setUser(user || null);
    } catch (e) {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(email, password) {
    const res = await api.login({ email, password });
    const { token, user } = pickAuthPayload(res);

    if (!token || !user) {
      throw new Error("INVALID_LOGIN_RESPONSE");
    }

    setToken(token);
    setUser(user);
  }

  async function register(name, email, password) {
    const res = await api.register({ name, email, password });
    const { token, user } = pickAuthPayload(res);

    if (!token || !user) {
      throw new Error("INVALID_REGISTER_RESPONSE");
    }

    setToken(token);
    setUser(user);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
