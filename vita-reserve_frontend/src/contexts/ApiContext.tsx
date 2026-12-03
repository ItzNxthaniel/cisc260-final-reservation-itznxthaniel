import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

interface Coordinator {
  discord_id: string;
  name: string;
  all_locations: boolean;
}

interface ScreeningPayload {
  overIncome: boolean;
  overAge: boolean;
  englishSpeaking: boolean;
  hasDisability: boolean;
  isVeteran: boolean;
}

interface ApiContextType {
  coordinator: Coordinator | null;
  loadingAuth: boolean;
  checkScreening: (payload: ScreeningPayload) => Promise<boolean>;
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

  //@ts-ignore
  const checkScreening = async (payload: ScreeningPayload): Promise<boolean> => {
    const res = await fetch("/api/screen", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error("Failed to check screening");

    const data: { isEligible: boolean } = await res.json();
    return data.isEligible;
  };

  return (
    <ApiContext.Provider value={{ coordinator, loadingAuth, checkScreening }}>
      {children}
    </ApiContext.Provider>
  );
}

export function useApi() {
  const context = useContext(ApiContext);
  if (!context) throw new Error("useApi must be used within an ApiProvider");

  return context;
}