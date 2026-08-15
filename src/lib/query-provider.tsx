import NetInfo from "@react-native-community/netinfo";
import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import React, { useEffect, useState } from "react";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 5 * 60_000, retry: 2, networkMode: "offlineFirst" },
      mutations: { retry: 3, networkMode: "offlineFirst" },
    },
  }));

  useEffect(() => onlineManager.setEventListener((setOnline) => NetInfo.addEventListener((state) => setOnline(Boolean(state.isConnected)))), []);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
