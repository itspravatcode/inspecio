import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi, inspectionApi, jobApi, notificationApi, userApi, type UserQuery } from "./endpoints";
import type { CheckType, CreateItemRequest, Job, JobStatus } from "./types";

export const queryKeys = {
  pricing: ["pricing"] as const,
  myJobs: ["jobs", "mine"] as const,
  availableJobs: ["jobs", "available"] as const,
  job: (id: number) => ["jobs", id] as const,
  items: (jobId: number) => ["jobs", jobId, "items"] as const,
  report: (jobId: number) => ["jobs", jobId, "report"] as const,
  notifications: ["notifications"] as const,
  unread: ["notifications", "unread"] as const,
  inspector: (id: number) => ["inspectors", id] as const,
  admin: ["admin"] as const,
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

// --- scheduling & reviews ---

export function useProposeVisit(jobId: number) {
  const onUpdated = useJobUpdated();
  return useMutation({
    mutationFn: ({ checkType, scheduledAt, note }: { checkType: CheckType; scheduledAt: string; note?: string }) =>
      jobApi.proposeVisit(jobId, checkType, scheduledAt, note),
    onSuccess: onUpdated,
  });
}

export function useConfirmVisit(jobId: number) {
  const onUpdated = useJobUpdated();
  return useMutation({
    mutationFn: (checkType: CheckType) => jobApi.confirmVisit(jobId, checkType),
    onSuccess: onUpdated,
  });
}

export function useReviewJob(jobId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ rating, comment }: { rating: number; comment?: string }) => jobApi.review(jobId, rating, comment),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export const useInspectorProfile = (id: number) =>
  useQuery({ queryKey: queryKeys.inspector(id), queryFn: () => userApi.inspector(id), enabled: Number.isFinite(id) });

// --- sharing ---

export function useShareReport(jobId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => inspectionApi.share(jobId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.job(jobId) }),
  });
}

export function useRevokeShare(jobId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => inspectionApi.revokeShare(jobId),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.job(jobId) }),
  });
}

// --- notifications ---

/** Badge count, polled. The full list is only fetched when the panel opens. */
export const useUnreadCount = () =>
  useQuery({ queryKey: queryKeys.unread, queryFn: notificationApi.unreadCount, refetchInterval: 30_000 });

export const useNotifications = (enabled: boolean) =>
  useQuery({ queryKey: queryKeys.notifications, queryFn: notificationApi.list, enabled });

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.markRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.notifications }),
  });
}

// --- admin ---

export const useAdminStats = () => useQuery({ queryKey: [...queryKeys.admin, "stats"], queryFn: adminApi.stats });

export const useAdminUsers = (query: UserQuery) =>
  useQuery({
    queryKey: [...queryKeys.admin, "users", query],
    queryFn: () => adminApi.users(query),
    placeholderData: keepPreviousData,
  });

export const useAdminJobs = (status: JobStatus | undefined, page: number, size: number) =>
  useQuery({
    queryKey: [...queryKeys.admin, "jobs", status, page, size],
    queryFn: () => adminApi.jobs(status, page, size),
    placeholderData: keepPreviousData,
  });

type AdminAction = "approve" | "revokeApproval" | "deactivate" | "activate";

export function useAdminUserAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action }: { id: number; action: AdminAction }) => adminApi[action](id),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin }),
  });
}
