import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('patili_user'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(load);

  const login = (data) => {
    localStorage.setItem('patili_user', JSON.stringify(data));
    setUser(data);
  };
  const logout = () => {
    localStorage.removeItem('patili_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin: user?.role === 'ADMIN' }}>
      {children}
    </AuthContext.Provider>
  );
}
