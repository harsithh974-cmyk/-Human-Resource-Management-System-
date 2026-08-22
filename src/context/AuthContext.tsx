/* ==========================================================================
   DAYFLOW HRMS - Auth Context Provider
   Explicit Login Required (No Silent Auto-Bypass on Page Open)
   ========================================================================== */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { User, UserRole, Employee } from '../types';

interface AuthContextType {
  user: User | null;
  employee: Employee | null;
  role: UserRole | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Require explicit login on page load/visit
  useEffect(() => {
    localStorage.removeItem('dayflow_token');
    setToken(null);
    setUser(null);
    setRole(null);
    setEmployee(null);
    setIsLoading(false);
  }, []);

  const fetchCurrentUser = async () => {
    const activeToken = localStorage.getItem('dayflow_token');
    if (!activeToken) {
      return;
    }

    try {
      const res = await apiRequest('/auth/me');
      if (res.success && res.user) {
        setUser(res.user);
        setRole(res.user.role);
        setEmployee(res.user.employee || null);
      } else {
        logout();
      }
    } catch (e) {
      logout();
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    const res = await apiRequest('/auth/login', 'POST', { email, password });
    
    if (res.success && res.token) {
      localStorage.setItem('dayflow_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setRole(res.user.role);
      setEmployee(res.user.employee || null);
      setIsLoading(false);
      return { success: true };
    } else {
      setIsLoading(false);
      return { success: false, error: res.error || 'Login failed. Please check your credentials.' };
    }
  };

  const logout = () => {
    localStorage.removeItem('dayflow_token');
    setToken(null);
    setUser(null);
    setRole(null);
    setEmployee(null);
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider value={{ user, employee, role, token, isLoading, login, logout, refreshUser }}>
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
