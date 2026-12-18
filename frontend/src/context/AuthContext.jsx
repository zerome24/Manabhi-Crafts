import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";
import { isApiConfigured } from "../services/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());

  useEffect(() => {
    let active = true;
    authService.hydrateSession().then((hydratedUser) => {
      if (active && hydratedUser) {
        setUser(hydratedUser);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const result = await authService.login(credentials);
    setUser(result.user);
    return result;
  };

  const register = async (payload) => {
    const result = await authService.register(payload);
    setUser(result.user);
    return result;
  };

  const updateProfile = async (updates) => {
    if (!user?.email) {
      throw new Error("No active customer session.");
    }
    const result = await authService.updateProfile(user.email, updates, user);
    setUser(result.user);
    return result;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isMockAuth: Boolean(user ? user.isMockProfile : !isApiConfigured()),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
