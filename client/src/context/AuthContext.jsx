import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/AuthService';

const AuthContext = createContext(null);

/**
 * AuthProvider — Wraps the application with authentication state.
 * Manages user, token, loading, and provides login/logout functions.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, validate the stored token by calling /api/auth/me
  useEffect(() => {
    const validateToken = async () => {
      if (!authService.isLoggedIn()) {
        setLoading(false);
        return;
      }

      try {
        const result = await authService.getMe();
        setUser(result.data.user);
      } catch {
        // Token invalid or expired — clear it
        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    validateToken();
  }, []);

  /**
   * Login and update context state.
   * @param {string} email
   * @param {string} password
   */
  const login = async (email, password) => {
    const result = await authService.login(email, password);
    setUser(result.data.user);
    return result;
  };

  /**
   * Signup and update context state.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   */
  const signup = async (name, email, password) => {
    const result = await authService.signup(name, email, password);
    setUser(result.data.user);
    return result;
  };

  /**
   * Logout — clear token and reset state.
   */
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook to access the auth context.
 * @returns {{ user: Object, loading: boolean, isAuthenticated: boolean, login: Function, signup: Function, logout: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
