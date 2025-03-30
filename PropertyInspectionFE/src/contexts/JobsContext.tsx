import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createContext, ReactNode, useContext, useMemo } from "react";
import { fetchJobs, updateJob,fetchJobImages } from "../apiCalls/fetchJobs";
import {
  JobsContextType,
  Job,
  UpdateJobInput,
  OptimisticContext,
  JobImage,
} from "../types/Job";

const JobsContext = createContext<JobsContextType | null>(null);

export const JobsProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const {
    data: jobs,
    error: jobError,
    isLoading,
  } = useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: fetchJobs,
  });
  const {data:jobImages} =useQuery<JobImage[]>({
    queryKey: ["jobImages"],
    queryFn: fetchJobImages,
  })

  const completedCheckMutation = useMutation<
    Job,
    Error,
    UpdateJobInput,
    OptimisticContext
  >({
    mutationFn: updateJob,
    onMutate: async (updatedJobInput) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["jobs"] });

      // Snapshot the previous value
      const previousJobs = queryClient.getQueryData<Job[]>(["jobs"]);

      // Optimistically update to the new value
      queryClient.setQueryData<Job[]>(["jobs"], (oldJobs) =>
        oldJobs?.map((job) =>
          job.id === updatedJobInput.id
            ? {
                ...job,
                initialInspectionDate: new Date().toISOString().split("T")[0],
                finalInspectionDate: new Date().toISOString().split("T")[0],
              }
            : job
        )
      );

      // Return the snapshot so we can rollback if needed
      return { previousJobs };
    },
    onError: (_, __, context) => {
      // Roll back if mutation fails
      queryClient.setQueryData(["jobs"], context?.previousJobs);
    },
    onSettled: () => {
      // Invalidate queries to ensure fresh data in background
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
  });

  const value = useMemo(
    () => ({ jobs, jobError, isLoading, completedCheckMutation,jobImages }),
    [jobs, jobError, isLoading, completedCheckMutation,jobImages]
  );

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
};

export const useJobs = () => {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error("useJobs must be used within a JobsProvider");
  }
  return context;
};
