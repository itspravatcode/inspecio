import { UseMutationResult } from "@tanstack/react-query";
import { AxiosResponse, AxiosError } from "axios";

// Form data for adding an inspection item
export interface AddInspectionItemFormData {
  checkType: string;
  itemName: string;
  condition: string;
  description: string;
  remark: string;
  inspectionId: number;
}

export interface Inspection {
  id: number;
  jobId: number;
  initialCheckStatus: "due" | "done" | null;
  finalCheckStatus: "due" | "done" | null;
}

export interface InspectionItem {
  id: number;
  inspectionId: number;
  checkType: "initialCheck" | "finalCheck";
  itemName: string;
  condition: "Good" | "Fair" | "Poor";
  description: string;
  remark: string;
  photo:string;
}
export interface Payment {
  id: number;
  jobId: number;
  amount: number;
  date: string;
  paymentMethod: string;
}

export interface InspectionContextType {
  inspections: Inspection[] | undefined;
  inspectionItems: InspectionItem[] | undefined;
  payments: Payment[] | undefined;
  inspectionError: unknown;
  inspectionItemsError: unknown;
  inspectionIsLoading: boolean;
  inspectionItemsIsLoading: boolean;
  mutationIsLoading:boolean;
  // New property for adding an inspection item
  addInspectionItem: UseMutationResult<
    AxiosResponse<InspectionItem>,
    AxiosError,
    AddInspectionItemFormData,
    unknown
  >;
}
