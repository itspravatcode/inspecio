import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { inspectionApi, jobApi } from "./endpoints";
import type { CheckType, CreateItemRequest, Job } from "./types";

export const queryKeys = {
  pricing: ["pricing"] as const,
  myJobs: ["jobs", "mine"] as const,
  availableJobs: ["jobs", "available"] as const,
  job: (id: number) => ["jobs", id] as const,
  items: (jobId: number) => ["jobs", jobId, "items"] as const,
  report: (jobId: number) => ["jobs", jobId, "report"] as const,
};

export const usePricing = () =>
  useQuery({ queryKey: queryKeys.pricing, queryFn: jobApi.pricing, staleTime: Infinity });

export const useMyJobs = () => useQuery({ queryKey: queryKeys.myJobs, queryFn: jobApi.mine });

export const useAvailableJobs = (enabled = true) =>
  useQuery({ queryKey: queryKeys.availableJobs, queryFn: jobApi.available, enabled, refetchInterval: 30_000 });

export const useJob = (id: number) =>
  useQuery({ queryKey: queryKeys.job(id), queryFn: () => jobApi.get(id), enabled: Number.isFinite(id) });

export const useItems = (jobId: number, enabled = true) =>
  useQuery({ queryKey: queryKeys.items(jobId), queryFn: () => inspectionApi.items(jobId), enabled });

export const useReport = (jobId: number, enabled = true) =>
  useQuery({ queryKey: queryKeys.report(jobId), queryFn: () => inspectionApi.report(jobId), enabled });

/** After any job mutation: put the fresh job in the cache and refresh the lists. */
function useJobUpdated() {
  const qc = useQueryClient();
  return (job: Job) => {
    qc.setQueryData(queryKeys.job(job.id), job);
    qc.invalidateQueries({ queryKey: ["jobs"] });
  };
}

export function useAcceptJob() {
  const onUpdated = useJobUpdated();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: jobApi.accept,
    onSuccess: onUpdated,
    // Someone else may have taken it: refresh the board either way.
    onError: () => qc.invalidateQueries({ queryKey: queryKeys.availableJobs }),
  });
}

export function useCancelJob() {
  const onUpdated = useJobUpdated();
  return useMutation({ mutationFn: jobApi.cancel, onSuccess: onUpdated });
}

export function useUploadJobImages(jobId: number) {
  const onUpdated = useJobUpdated();
  return useMutation({ mutationFn: (files: File[]) => jobApi.uploadImages(jobId, files), onSuccess: onUpdated });
}

export function useAddItem(jobId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item, photo }: { item: CreateItemRequest; photo?: File }) =>
      inspectionApi.addItem(jobId, item, photo),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.items(jobId) }),
  });
}

export function useDeleteItem(jobId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (itemId: number) => inspectionApi.deleteItem(jobId, itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.items(jobId) }),
  });
}

export function useCompleteCheck(jobId: number) {
  const onUpdated = useJobUpdated();
  return useMutation({
    mutationFn: (checkType: CheckType) => inspectionApi.completeCheck(jobId, checkType),
    onSuccess: onUpdated,
  });
}
