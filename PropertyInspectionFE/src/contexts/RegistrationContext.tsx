import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";

// Define the input data for registration
interface RegistrationData {
  name: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  role: string;  // "inspector" or "client"
}

// Define the expected response structure
interface RegistrationResponse {
  message: string;
  inspector?: any; // If registered as inspector
  client?: any;    // If registered as client
}

interface RegistrationContextProps {
  register: (data: RegistrationData) => void;
  registrationIsLoading: boolean;
  error: unknown;
  registrationData?: RegistrationResponse;
}

const RegistrationContext = createContext<RegistrationContextProps | null>(null);

export const RegistrationProvider = ({ children }: { children: ReactNode }) => {
  // Local state to store registration response data
  const [registrationData, setRegistrationData] = useState<RegistrationResponse | undefined>(undefined);

  const registrationMutation = useMutation({
    mutationFn: async (registrationData: RegistrationData) => {
      return await axios.post('/api/register', registrationData);
    },
    onSuccess: (response) => {
      console.log("Registration successful:", response.data);
      setRegistrationData(response.data);
    },
    onError: (error) => {
      console.error("Registration failed:", error);
    },
  });

  const registrationIsLoading = registrationMutation.isPending
  const value = useMemo(() => ({
    register: registrationMutation.mutate,
    registrationIsLoading,
    error: registrationMutation.error,
    registrationData,
  }), [registrationIsLoading, registrationMutation.error, registrationData]);

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
};

export const useRegistration = () => {
  const context = useContext(RegistrationContext);
  if (context === null) {
    throw new Error("useRegistration must be used within a RegistrationProvider");
  }
  return context;
};
