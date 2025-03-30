import { useQuery } from "@tanstack/react-query";
import { createContext, ReactNode, useContext, useMemo} from "react";
import {fetchClients} from '../apiCalls/fetchClients'
import { ClientsContextType } from "../types/client"; 

const ClientsContext = createContext<ClientsContextType |null>(null);

export const ClientsProvider = ({ children }: { children: ReactNode }) => {
  const {
    data: clients,
    error: clientError,
    isLoading,
  } = useQuery({
    queryKey: ["clients"],
    queryFn: fetchClients,
  });

 
  const value = useMemo(
    () => ({ clients, clientError, isLoading}),
    [clients, isLoading]
  );
  return (
    <ClientsContext.Provider
      value={value}
    >
      {children}
    </ClientsContext.Provider>
  );
};

export const useClients = () => {
  const context = useContext(ClientsContext);
  if (context === null) {
    throw new Error("useClient must be used within a ClientProvider");
  }
  return context;
};