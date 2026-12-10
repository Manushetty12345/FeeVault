import { createContext, useContext } from 'react';

export const AuthCtx = createContext(null);

export const useAuth = () => {
  const user = useContext(AuthCtx);
  return { user, isSuper: user?.role === 'SUPER_ADMIN' };
};

// Safe account / IFSC display helpers (preserves already-masked strings from backend)
export const maskAcct = (v, isSuper) => {
  if (!v) return '—';
  const s = String(v);
  if (isSuper) return s;
  if (s.startsWith('XXXX')) return s;
  return `XXXX ${s.replace(/\D/g, '').slice(-4) || '0000'}`;
};

export const maskIfsc = (v, isSuper) => {
  if (!v) return '—';
  const s = String(v);
  if (isSuper) return s;
  if (s.includes('•')) return s;
  return `${s.slice(0, 4)}•••••••`;
};
