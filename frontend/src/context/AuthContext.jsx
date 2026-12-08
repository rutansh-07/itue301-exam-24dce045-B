import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('sp_token');
    const customer = localStorage.getItem('sp_customer');
    const role = localStorage.getItem('sp_role');
    return token
      ? { token, customer: customer ? JSON.parse(customer) : null, role }
      : { token: null, customer: null, role: null };
  });

  const login = (customer, token) => {
    const role = customer?.role || 'customer';
    localStorage.setItem('sp_token', token);
    localStorage.setItem('sp_customer', JSON.stringify(customer));
    localStorage.setItem('sp_role', role);
    setAuth({ customer, token, role });
  };

  const logout = () => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_customer');
    localStorage.removeItem('sp_role');
    setAuth({ customer: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);