import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('mopak_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); }
      catch(e) { localStorage.removeItem('mopak_user'); }
    }
    setLoading(false);
  }, []);

  function login(userData) {
    setUser(userData);
    localStorage.setItem('mopak_user', JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('mopak_user');
  }

  function hasModule(mod) {
    if (!user) return false;
    if (user.uloga === 'admin') return true;
    return user.moduli?.includes(mod);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasModule }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
