import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthResponse } from '../types/index';
import { authAPI, userAPI } from '../services/api';
// TypeScript refresh

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    zodiacSign?: string,
    birthDate?: string
  ) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const token = localStorage.getItem('token');
    if (token) {
      // Check if it's a mock token
      if (token.startsWith('mock-jwt-token-')) {
        // Mock user data for testing
        const mockUser: User = {
          id: '1',
          name: 'Göksu Gültekin',
          email: 'gultekingoksu4@gmail.com',
          zodiacSign: 'Leo',
          birthDate: '1995-08-15',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setUser(mockUser);
        setLoading(false);
      } else {
        // Try to fetch real user profile
        fetchUserProfile();
      }
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await userAPI.getProfile();
      setUser(response.data.user);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // Temporary mock authentication for testing
      if (email === 'gultekingoksu4@gmail.com' && password.length >= 6) {
        const mockUser: User = {
          id: '1',
          name: 'Göksu Gültekin',
          email: email,
          zodiacSign: 'Leo',
          birthDate: '1995-08-15',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const mockToken = 'mock-jwt-token-' + Date.now();
        localStorage.setItem('token', mockToken);
        setUser(mockUser);
        return;
      }
      
      // Try real API if mock doesn't match
      const response = await authAPI.login({ email, password });
      const data: AuthResponse = response.data;
      localStorage.setItem('token', data.token);
      setUser(data.user);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Login failed. Please try again.'
      );
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    zodiacSign?: string,
    birthDate?: string
  ) => {
    try {
      const response = await authAPI.register({
        name,
        email,
        password,
        zodiacSign,
        birthDate,
      });
      const data: AuthResponse = response.data;
      localStorage.setItem('token', data.token);
      setUser(data.user);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message ||
          'Registration failed. Please try again.'
      );
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

