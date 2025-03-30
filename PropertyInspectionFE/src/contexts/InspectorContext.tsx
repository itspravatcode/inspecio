import { useQuery } from "@tanstack/react-query";
import { createContext, ReactNode, useContext, useMemo} from "react";
import {fetchInspectors} from '../apiCalls/fetchInspectors'
import { InspectorsContextType } from "../types/inspector";


const InspectorsContext = createContext<InspectorsContextType|null>(null);

export const InspectorsProvider = ({ children }: { children: ReactNode }) => {
  const {
    data: inspectors,
    error: inspectorError,
    isLoading,
  } = useQuery({
    queryKey: ["inspectors"],
    queryFn: fetchInspectors,
  });

 


  const value = useMemo(
    () => ({ inspectors, inspectorError, isLoading}),
    [inspectors, isLoading]
  );
  return (
    <InspectorsContext.Provider
      value={value}
    >
      {children}
    </InspectorsContext.Provider>
  );
};

export const useInspectors = () => {
  const context = useContext(InspectorsContext);
  if (context === null) {
    throw new Error("useCompanies must be used within a CompaniesProvider");
  }
  return context;
};