import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create the context container
export const AuthContext = createContext();

// Create the provider that wraps our app and distributes user state
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the app first loads, check if user is already logged in (saved in browser memory)
  useEffect(() => {
    const savedUser = localStorage.getItem('siteTraceUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // 1. REGISTER USER FUNCTION
  const register = async (name, email, password, role) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name,
        email,
        password,
        role,
      });

      // Save user details and token in browser memory
      localStorage.setItem('siteTraceUser', JSON.stringify(response.data));
      setUser(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  // 2. LOGIN USER FUNCTION
  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
      });

      // Save user details and token in browser memory
      localStorage.setItem('siteTraceUser', JSON.stringify(response.data));
      setUser(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid email or password',
      };
    }
  };

  // 3. LOGOUT USER FUNCTION
  const logout = () => {
    localStorage.removeItem('siteTraceUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};