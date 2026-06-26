import { createContext, useContext, useEffect, useState, PropsWithChildren } from "react";
import * as auth from "../services/auth";

interface AuthCtx {
  isAuthenticated: boolean;
  ready: boolean;   // false tant qu'on n'a pas lu le stockage au démarrage
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const Ctx = createContext<AuthCtx | null>(null);

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [isAuthenticated, setAuth] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {                       // restauration de session au démarrage
    auth.isAuthenticated().then((ok) => { setAuth(ok); setReady(true); });
  }, []);

  const value: AuthCtx = {
    isAuthenticated, ready,
    login: async (email, password) => { await auth.login(email, password); setAuth(true); },
    logout: async () => { await auth.logout(); setAuth(false); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth hors AuthProvider");
  return ctx;
};
