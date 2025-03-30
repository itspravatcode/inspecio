// InspectionContext.tsx
import { createContext, ReactNode, useContext, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosResponse, AxiosError } from "axios";
import {
  fetchInspectionItems,
  fetchInspections,
  fetchPayment
} from "../apiCalls/fetchInspections";
import {
  InspectionContextType,
  Inspection,
  InspectionItem,
  AddInspectionItemFormData,
  Payment
} from "../types/inspection";

const InspectionContext = createContext<InspectionContextType | null>(null);

export const InspectionProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  // Fetch inspections
  const {
    data: inspections,
    error: inspectionError,
    isLoading: inspectionIsLoading,
  } = useQuery<Inspection[]>({
    queryKey: ["inspections"],
    queryFn: fetchInspections,
  });

  // Fetch inspection items
  const {
    data: inspectionItems,
    error: inspectionItemsError,
    isLoading: inspectionItemsIsLoading,
  } = useQuery<InspectionItem[]>({
    queryKey: ["inspectionItems"],
    queryFn: fetchInspectionItems,
  });

  const {data:payments}=useQuery<Payment[]>({
    queryKey: ["payment"],
    queryFn: fetchPayment,
  })

  // Create a mutation for adding an inspection item
  const addInspectionItemMutation = useMutation<
    AxiosResponse<InspectionItem>, // Response type from axios
    AxiosError, // Error type
    AddInspectionItemFormData // Variables type
  >({
    mutationFn: (newItem) => axios.post("/api/add-inspection-item", newItem),
    onSuccess: (data) => {
      console.log("Item added successfully:", data.data);
      queryClient.invalidateQueries({ queryKey: ["inspectionItems"] });
    },
    onError: (error) => {
      console.error("Error adding item:", error);
    },
  });
  const mutationIsLoading = addInspectionItemMutation.status === "pending";
  // Combine queries and mutation into a single value
  const value = useMemo(
    () => ({
      inspections,
      inspectionItems,
      inspectionError,
      inspectionItemsError,
      inspectionIsLoading,
      inspectionItemsIsLoading,
      addInspectionItem: addInspectionItemMutation,
      mutationIsLoading,
      payments
    }),
    [
      inspections,
      inspectionItems,
      inspectionError,
      inspectionItemsError,
      inspectionIsLoading,
      inspectionItemsIsLoading,
      addInspectionItemMutation,
      mutationIsLoading,
      payments
    ]
  );

  return (
    <InspectionContext.Provider value={value}>
      {children}
    </InspectionContext.Provider>
  );
};

export const useInspection = () => {
  const context = useContext(InspectionContext);
  if (context === null) {
    throw new Error("useInspection must be used within an InspectionProvider");
  }
  return context;
};
