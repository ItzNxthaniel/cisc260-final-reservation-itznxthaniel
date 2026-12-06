import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Coordinator } from "../types.ts"

interface ApiContextType {
  coordinator: Coordinator | null;
  loadingAuth: boolean;
}

const ApiContext = createContext<ApiContextType | null>(null);

export function ApiProvider({ children }: { children: ReactNode }) {
  const [coordinator, setCoordinator] = useState<Coordinator | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);

  useEffect(() => {
    fetch("/api/@me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Coordinator | null) => setCoordinator(data))
      .catch(() => setCoordinator(null))
      .finally(() => setLoadingAuth(false));
  }, []);

  return (
    <ApiContext.Provider value={{ coordinator, loadingAuth }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) throw new Error("useApi must be used within an ApiProvider");

  return context;
}