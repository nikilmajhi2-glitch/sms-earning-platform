import { createContext, useContext } from 'react';

const AuthContext = createContext({
  user: null,
  userProfile: null,
  isAdmin: false
});

export const AuthProvider = AuthContext.Provider;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default AuthContext;

