import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import Cookies from 'js-cookie';
import { authApi, AuthResponse, User } from '../api/auth'; // Import User and AuthResponse

// Removed local User interface definition

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
  isAgent: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('AuthContext useEffect: checking for stored user...');
    const storedUser = Cookies.get('user');
    // Removed checking for 'token' cookie as it's httpOnly and not accessible by JS
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        console.log('AuthContext useEffect: User found:', parsedUser);
      } catch (e) {
        console.error('AuthContext useEffect: Error parsing stored user, clearing user cookie:', e);
        Cookies.remove('user');
      }
    } else {
      console.log('AuthContext useEffect: No stored user found.');
    }
    setLoading(false);
  }, []);

  const handleAuthResponse = (response: AuthResponse) => {
    // AuthResponse is now directly the User object
    const responseUser = response;
    console.log('handleAuthResponse: Setting user cookie and user state', { responseUser });
    // Do NOT set 'token' cookie here, as the backend sets an httpOnly 'jwt' cookie.
    Cookies.set('user', JSON.stringify(responseUser), { expires: 7, secure: import.meta.env.PROD, sameSite: 'Lax' });
    setUser(responseUser);
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password });
      handleAuthResponse(response.data);
    } catch (error) {
      console.error('AuthContext login error:', error);
      throw error;
    }
  };

  const register = async (data: Parameters<typeof authApi.register>[0]) => {
    try {
      const response = await authApi.register(data);
      handleAuthResponse(response.data);
    } catch (error) {
      console.error('AuthContext register error:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('logout called: Clearing user cookie and user state.');
    // Only remove 'user' cookie. The httpOnly 'jwt' cookie cannot be removed by JS.
    // Backend should have a logout endpoint to clear its own httpOnly cookie.
    Cookies.remove('user');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'ADMIN',
    isAgent: user?.role === 'AGENT',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};