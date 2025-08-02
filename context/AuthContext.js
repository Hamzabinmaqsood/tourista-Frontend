// In context/AuthContext.js
import React, { createContext, useContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../src/services/api';

// 1. Create the context
const AuthContext = createContext(null);

// 2. Create the Provider component. This will be the default export.
export default function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    token: null,
    authenticated: false,
    isGuest: false,
  });

  const login = async (token, refreshToken) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('refreshToken', refreshToken);
    setAuthState({ token: token, authenticated: true });
  };

  const logout = async () => {
    delete api.defaults.headers.common['Authorization'];
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('refreshToken');
    setAuthState({ token: null, authenticated: false });
  };

  const loginAsGuest = () => {
    // Set authenticated to true so the user can access the app, but flag as guest
    setAuthState({ token: null, authenticated: true, isGuest: true });
  };

  return (
    <AuthContext.Provider value={{ authState, login, logout, loginAsGuest }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create and export the custom hook for easy access.
export const useAuth = () => {
  return useContext(AuthContext);
};