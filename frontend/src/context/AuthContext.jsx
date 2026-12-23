import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() =>
    authService.isAuthenticated() ? authService.getUserFromStorage() : null
  );

  const role = user?.role || null;
  const isAdmin = role === 'ADMIN';
  const isAuthenticated = !!user;

  // Keep localStorage user in sync when the profile is updated
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }, [user]);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    if (data?.user) {
      setUser(data.user);
      return { success: true, user: data.user };
    }
    return { success: true };
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    if (data?.user) {
      setUser(data.user);
      return { success: true, user: data.user };
    }
    return { success: true };
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }
  };

  const updateUserProfile = (fields) => {
    setUser((prev) => ({ ...(prev || {}), ...fields }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin,
        isAuthenticated,
        login,
        register,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
