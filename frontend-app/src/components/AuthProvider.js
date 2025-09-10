'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser, login as authLogin, logout as authLogout } from '../lib/auth';

// Create context
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check for user on initial load
  useEffect(() => {
    const checkUser = () => {
      const userData = getUser();
      setUser(userData);
      setLoading(false);
    };
    
    checkUser();
  }, []);

  // Login function
  const login = (token) => {
    authLogin(token);
    const userData = getUser();
    setUser(userData);
    return userData;
  };

  // Logout function
  const logout = () => {
    authLogout();
    setUser(null);
    router.push('/login');
  };

  // Context value
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth() {
  return useContext(AuthContext);
}
