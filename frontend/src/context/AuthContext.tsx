import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, loginApi, registerApi, getProfileApi, updateProfileApi } from '../api/auth';
import { shouldUseStaticData } from '../api/staticStore';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string, bio?: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: { name?: string; email?: string; bio?: string; avatar?: string }) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('prompteo_auth_token') || localStorage.getItem('promptdeck_auth_token') || null;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const saveToken = (newToken: string | null) => {
    setToken(newToken);
    if (newToken) {
      localStorage.setItem('prompteo_auth_token', newToken);
    } else {
      localStorage.removeItem('prompteo_auth_token');
      localStorage.removeItem('promptdeck_auth_token');
    }
  };

  const refreshProfile = async () => {
    if (shouldUseStaticData()) {
      setUser(null);
      setLoading(false);
      return;
    }
    const currentToken = localStorage.getItem('prompteo_auth_token') || localStorage.getItem('promptdeck_auth_token');
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await getProfileApi();
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        setUser(null);
        saveToken(null);
      }
    } catch {
      setUser(null);
      saveToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginApi({ email, password });
      if (res.success && res.data) {
        saveToken(res.data.token);
        setUser(res.data.user);
        setLoading(false);
        return true;
      } else {
        setError(res.message || 'Login failed');
        setLoading(false);
        return false;
      }
    } catch (err: any) {
      setError(err?.message || 'Login failed due to a network error');
      setLoading(false);
      return false;
    }
  };

  const register = async (name: string, email: string, password: string, bio?: string): Promise<boolean> => {
    setError(null);
    setLoading(true);
    try {
      const res = await registerApi({ name, email, password, bio });
      if (res.success && res.data) {
        saveToken(res.data.token);
        setUser(res.data.user);
        setLoading(false);
        return true;
      } else {
        setError(res.message || 'Registration failed');
        setLoading(false);
        return false;
      }
    } catch (err: any) {
      setError(err?.message || 'Registration failed due to a network error');
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    saveToken(null);
    setUser(null);
    setError(null);
  };

  const updateProfile = async (data: { name?: string; email?: string; bio?: string; avatar?: string }): Promise<boolean> => {
    setError(null);
    try {
      const res = await updateProfileApi(data);
      if (res.success && res.data) {
        setUser(res.data);
        return true;
      } else {
        setError(res.message || 'Failed to update profile');
        return false;
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile');
      return false;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
        clearError,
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
