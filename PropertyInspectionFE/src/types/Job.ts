import { useMutation } from "@tanstack/react-query";

export interface Job {
  id: number;
  clientId: number; // References the client who posted the job
  inspectorId?: number | null; // References the inspector who accepted the job (if any)
  typeOfCheck: string; // e.g. "basic", "standard", "premium"
  placesToBeChecked: string[]; // For "premium", a list of places; otherwise, an empty array or default value.
  status: "on listing" | "ongoing" | "completed";
  acceptedDate: string | null;
  initialInspectionDate: string | null;
  finalInspectionDate: string | null;
  jobLocation: {
    gps: string;
    address: string;
  };
  postedDate: string;
}

export interface JobsContextType {
  jobs: Job[] | undefined;
  jobError: unknown;
  isLoading: boolean;
}

export interface CreateJobInputType {
  clientId: number;
  typeOfCheck: string; // e.g. "basic", "standard", "premium"
  placesToBeChecked: string[]; // For "premium" inspections
  jobLocation: {
    gps: string;
    address: string;
  };
  jobImages: string[]; // List of image URLs for the job
  amount: number; // Payment amount for the job
  paymentMethod: string; // e.g. "upi"
}

export interface CreateJobContextType {
  createJob: (jobData: CreateJobInputType) => void;
  status: "idle" | "loading" | "success" | "error" | "pending";
  error: Error | null; // Instead of unknown
  data?: Job;
}

export interface JobImage {
  id: number;
  jobId: number;
  imageUrl: string;
}
export interface UpdateJobInput {
  id: number;
  checkType: "initialInspection" | "finalInspection";
  date: string; // The new date value in string format
}


export interface JobsContextType {
  jobs: Job[] | undefined;
  jobError: unknown;
  isLoading: boolean;
  jobImages: JobImage[] | undefined; 
  completedCheckMutation: ReturnType<
    typeof useMutation<Job, Error, UpdateJobInput>
  >;
}
export type OptimisticContext = {
  previousJobs: Job[] | undefined;
};
