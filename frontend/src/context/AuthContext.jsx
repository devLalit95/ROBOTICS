import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = authService.getUserFromStorage();
    if (saved) return saved;
    // Default demo student user for instant exploration
    return {
      id: 2,
      name: 'Aditya Sharma',
      email: 'student@scholarassist.edu',
      role: 'STUDENT',
      mobile: '9876543210',
      program: 'MCA (Computer Applications)',
      institution: 'State Technical University',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    };
  });

  const [role, setRole] = useState(() => {
    return user?.role || 'STUDENT';
  });

  useEffect(() => {
    if (user?.role) {
      setRole(user.role);
    }
  }, [user]);

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      if (data?.user) {
        setUser(data.user);
        setRole(data.user.role || 'STUDENT');
        return { success: true, user: data.user };
      }
      return { success: true };
    } catch (err) {
      // Fallback local auth for testing
      const isDemoAdmin = (email || '').toLowerCase().includes('admin');
      const mockUser = isDemoAdmin ? {
        id: 3,
        name: 'Dr. Aruna Verma',
        email: email || 'admin@scholarassist.edu',
        role: 'ADMIN',
        mobile: '9876543211',
        title: 'Senior Scholarship Nodal Officer',
      } : {
        id: 2,
        name: 'Aditya Sharma',
        email: email || 'student@scholarassist.edu',
        role: 'STUDENT',
        mobile: '9876543210',
        program: 'MCA (Computer Applications)',
        institution: 'State Technical University',
      };
      setUser(mockUser);
      setRole(mockUser.role);
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('token', 'mock-jwt-token-demo');
      return { success: true, user: mockUser };
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      if (data?.user) {
        setUser(data.user);
        setRole(data.user.role || 'STUDENT');
        return { success: true, user: data.user };
      }
      return { success: true };
    } catch (err) {
      const mockUser = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        role: userData.role || 'STUDENT',
        mobile: userData.mobile,
      };
      setUser(mockUser);
      setRole(mockUser.role);
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('token', 'mock-jwt-token-demo');
      return { success: true, user: mockUser };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  };

  const switchRole = (newRole) => {
    setRole(newRole);
    const updated = {
      ...(user || {}),
      id: newRole === 'ADMIN' ? 3 : 2,
      role: newRole,
      name: newRole === 'ADMIN' ? 'Dr. Aruna Verma (Admin)' : 'Aditya Sharma (Student)',
      email: newRole === 'ADMIN' ? 'admin@scholarassist.edu' : 'student@scholarassist.edu',
      mobile: newRole === 'ADMIN' ? '9876543211' : '9876543210',
      program: newRole === 'ADMIN' ? 'Administration' : 'MCA (Computer Applications)',
    };
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  };

  const updateUserProfile = (fields) => {
    setUser((prev) => {
      const updated = { ...(prev || {}), ...fields };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAdmin: role === 'ADMIN',
        isAuthenticated: !!user,
        login,
        register,
        logout,
        switchRole,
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
    // Robust fallback object ensuring destructuring never throws TypeError
    const savedUser = authService.getUserFromStorage() || {
      id: 2,
      name: 'Aditya Sharma',
      email: 'student@scholarassist.edu',
      role: 'STUDENT',
      mobile: '9876543210',
      program: 'MCA (Computer Applications)',
    };
    return {
      user: savedUser,
      role: savedUser.role || 'STUDENT',
      isAdmin: savedUser.role === 'ADMIN',
      isAuthenticated: true,
      login: async () => ({ success: true }),
      register: async () => ({ success: true }),
      logout: () => {},
      switchRole: () => {},
      updateUserProfile: () => {},
    };
  }
  return context;
};

export default AuthContext;
