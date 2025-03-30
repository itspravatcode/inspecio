import { createContext, ReactNode, useContext, useMemo } from "react";
import { useMutation, useQueryClient, UseMutationResult } from "@tanstack/react-query";
import { CreateJobContextType, CreateJobInputType, Job } from "../types/Job";

const CreateJobContext = createContext<CreateJobContextType | null>(null);

export const CreateJobProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const createJobMutation: UseMutationResult<Job, Error, CreateJobInputType> = useMutation({
    mutationFn: async (jobData: CreateJobInputType): Promise<Job> => {
      const response = await fetch("/api/job/createjob", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create job");
      }
      return response.json();
    },
    onMutate: async (newJob) => {
      // Cancel any outgoing refetches for "jobs" so they don't overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: ["jobs"] });

      // Snapshot the previous jobs so we can roll back if needed
      const previousJobs = queryClient.getQueryData<Job[]>(["jobs"]);

      // Create an optimistic job using a temporary id (Date.now() gives a number)
      const optimisticJob: Job = {
        ...newJob,
        id: Date.now(), // Temporary ID
        acceptedDate: null,
        initialInspectionDate: null,
        finalInspectionDate: null,
        status: "on listing", // Default status for a new job
        postedDate: new Date().toISOString(), // Set postedDate to the current date/time
      };
      

      // Optimistically update the "jobs" cache by adding the new job
      queryClient.setQueryData<Job[]>(["jobs"], (oldJobs) =>
        oldJobs ? [...oldJobs, optimisticJob] : [optimisticJob]
      );

      // Return context with the snapshot to roll back on error
      return { previousJobs };
    },
    onError: (context: any) => {
      // Roll back to the previous jobs if the mutation fails
      if (context?.previousJobs) {
        queryClient.setQueryData(["jobs"], context.previousJobs);
      }
    },
    onSettled: () => {
      // Invalidate "jobs" query to ensure fresh data from the server
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  const value = useMemo<CreateJobContextType>(
    () => ({
      createJob: createJobMutation.mutate,
      status: createJobMutation.status,
      error: createJobMutation.error,
      data: createJobMutation.data,
    }),
    [createJobMutation]
  );

  return (
    <CreateJobContext.Provider value={value}>
      {children}
    </CreateJobContext.Provider>
  );
};

export const useCreateJob = () => {
  const context = useContext(CreateJobContext);
  if (!context) {
    throw new Error("useCreateJob must be used within a CreateJobProvider");
  }
  return context;
};
