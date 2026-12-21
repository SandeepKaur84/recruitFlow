import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const verify = async () => {
    try {
      const res = await api.get("/auth/verify");
      const verifiedUser = res?.data?.user || null;
      setUser(verifiedUser);
      return verifiedUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verify();
  }, []);

  const login = async (payload) => {
    const res = await api.post("/auth/login", payload);
    const loggedInUser = res?.data?.user || null;
    setUser(loggedInUser);
    return res;
  };

  const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    const registeredUser = res?.data?.user || null;
    setUser(registeredUser);
    return res;
  };

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/me");
      const freshUser = res?.data?.user || null;
      setUser(freshUser);
      return freshUser;
    } catch {
      setUser(null);
      return null;
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore network errors; we clear the session locally anyway
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuth: !!user,
        loading,
        logout,
        verify,
        login,
        register,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};