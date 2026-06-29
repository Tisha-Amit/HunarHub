import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe } from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [entrepreneurProfile, setEntrepreneurProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('hunarhub_token');
    const savedUser = localStorage.getItem('hunarhub_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      fetchMe();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchMe = async () => {
    try {
      const { data } = await getMe();
      setUser(data.user);
      setEntrepreneurProfile(data.entrepreneurProfile || null);
      localStorage.setItem('hunarhub_user', JSON.stringify(data.user));
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await loginUser({ email, password });
    localStorage.setItem('hunarhub_token', data.token);
    localStorage.setItem('hunarhub_user', JSON.stringify(data.user));
    setUser(data.user);
    setEntrepreneurProfile(data.entrepreneurProfile || null);
    return data;
  };

  const register = async (formData) => {
    const { data } = await registerUser(formData);
    localStorage.setItem('hunarhub_token', data.token);
    localStorage.setItem('hunarhub_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('hunarhub_token');
    localStorage.removeItem('hunarhub_user');
    setUser(null);
    setEntrepreneurProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, entrepreneurProfile, setEntrepreneurProfile, loading, login, register, logout, fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
