import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Verificar se há sessão salva no localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('imhomecare_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const login = async (nameOrEmail, emailOrPassword, maybePassword) => {
    // TODO: Integrar com API futura
    // Por enquanto, validação mock
    const hasNameParam = typeof maybePassword !== 'undefined';
    const name = hasNameParam ? nameOrEmail : 'Ana Clara Souza';
    const email = hasNameParam ? emailOrPassword : nameOrEmail;
    const password = hasNameParam ? maybePassword : emailOrPassword;

    if (name && email && password) {
      const userData = {
        id: 1,
        name: name.trim(),
        email: email,
        role: 'Cuidadora de Idosos',
        registration: 'CRE: 12.345/SP',
        status: 'Ativa',
        avatar: '👩‍⚕️'
      };
      
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('imhomecare_user', JSON.stringify(userData));
      return { success: true };
    }
    
    return { success: false, error: 'Credenciais inválidas' };
  };

  const verifyOTP = async (code) => {
    // TODO: Integrar com API futura
    // Por enquanto, aceita código demo: 123456
    if (code === '123456') {
      return { success: true };
    }
    return { success: false, error: 'Código inválido' };
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('imhomecare_user');
  };

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('imhomecare_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    verifyOTP,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
