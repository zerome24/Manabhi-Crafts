import { createContext, useContext, useEffect, useState } from "react";
import { adminApi, clearAdminToken, getAdminToken } from "../services/adminApi";

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(getAdminToken()));

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setIsLoading(false);
      return undefined;
    }
    let active = true;
    adminApi
      .fetchMe()
      .then((user) => {
        if (active && user?.role === "admin") {
          setAdminUser(user);
        } else {
          clearAdminToken();
          if (active) setAdminUser(null);
        }
      })
      .catch(() => {
        clearAdminToken();
        if (active) setAdminUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const user = await adminApi.login(credentials);
    if (user?.role !== "admin") {
      clearAdminToken();
      throw new Error("Administrator privileges are required.");
    }
    setAdminUser(user);
    return user;
  };

  const logout = () => {
    adminApi.logout();
    setAdminUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAdminAuthenticated: Boolean(adminUser && adminUser.role === "admin"),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
