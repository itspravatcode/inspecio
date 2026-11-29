import { http } from "./http";
import type {
  AdminStats,
  AuthResponse,
  ChangePasswordRequest,
  CheckType,
  CreateItemRequest,
  CreateJobRequest,
  InspectionItem,
  InspectorProfile,
  Job,
  JobReview,
  JobStatus,
  LoginRequest,
  NotificationPage,
  PackageInfo,
  PageResponse,
  RegisterRequest,
  Report,
  Role,
  ShareInfo,
  UpdateProfileRequest,
  User,
} from "./types";

const data = <T,>(p: Promise<{ data: T }>) => p.then((r) => r.data);
const done = (p: Promise<unknown>) => p.then(() => undefined);

/** JSON as a multipart part, which Spring binds via @RequestPart. */
const jsonPart = (value: unknown) => new Blob([JSON.stringify(value)], { type: "application/json" });

export const authApi = {
  login: (body: LoginRequest) => data(http.post<AuthResponse>("/api/auth/login", body)),
  register: (body: RegisterRequest) => data(http.post<AuthResponse>("/api/auth/register", body)),
  logout: () => done(http.post("/api/auth/logout")),
  verifyEmail: (token: string) => data(http.post<User>("/api/auth/verify-email", { token })),
  resendVerification: () => done(http.post("/api/auth/resend-verification")),
  forgotPassword: (email: string) => done(http.post("/api/auth/forgot-password", { email })),
  resetPassword: (token: string, newPassword: string) =>
    done(http.post("/api/auth/reset-password", { token, newPassword })),
};

export const userApi = {
  me: () => data(http.get<User>("/api/users/me")),
  update: (body: UpdateProfileRequest) => data(http.put<User>("/api/users/me", body)),
  changePassword: (body: ChangePasswordRequest) => done(http.put("/api/users/me/password", body)),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return data(http.post<User>("/api/users/me/photo", form));
  },
  inspector: (id: number) => data(http.get<InspectorProfile>(`/api/inspectors/${id}`)),
};

export const jobApi = {
  pricing: () => data(http.get<PackageInfo[]>("/api/pricing")),
  mine: () => data(http.get<Job[]>("/api/jobs")),
  available: () => data(http.get<Job[]>("/api/jobs/available")),
  get: (id: number) => data(http.get<Job>(`/api/jobs/${id}`)),
  create: (body: CreateJobRequest) => data(http.post<Job>("/api/jobs", body)),
  uploadImages: (id: number, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("images", f));
    return data(http.post<Job>(`/api/jobs/${id}/images`, form));
  },
  accept: (id: number) => data(http.post<Job>(`/api/jobs/${id}/accept`)),
  cancel: (id: number) => data(http.post<Job>(`/api/jobs/${id}/cancel`)),
  proposeVisit: (id: number, checkType: CheckType, scheduledAt: string, note?: string) =>
    data(http.put<Job>(`/api/jobs/${id}/visits/${checkType}`, { scheduledAt, note })),
  confirmVisit: (id: number, checkType: CheckType) =>
    data(http.post<Job>(`/api/jobs/${id}/visits/${checkType}/confirm`)),
  review: (id: number, rating: number, comment?: string) =>
    data(http.post<JobReview>(`/api/jobs/${id}/review`, { rating, comment })),
};

export const inspectionApi = {
  items: (jobId: number, checkType?: CheckType) =>
    data(http.get<InspectionItem[]>(`/api/jobs/${jobId}/items`, { params: { checkType } })),
  addItem: (jobId: number, item: CreateItemRequest, photo?: File) => {
    const form = new FormData();
    form.append("item", jsonPart(item));
    if (photo) form.append("photo", photo);
    return data(http.post<InspectionItem>(`/api/jobs/${jobId}/items`, form));
  },
  deleteItem: (jobId: number, itemId: number) => done(http.delete(`/api/jobs/${jobId}/items/${itemId}`)),
  completeCheck: (jobId: number, checkType: CheckType) =>
    data(http.post<Job>(`/api/jobs/${jobId}/checks/${checkType}/complete`)),
  report: (jobId: number) => data(http.get<Report>(`/api/jobs/${jobId}/report`)),
  share: (jobId: number) => data(http.post<ShareInfo>(`/api/jobs/${jobId}/report/share`)),
  revokeShare: (jobId: number) => done(http.delete(`/api/jobs/${jobId}/report/share`)),
  publicReport: (token: string) => data(http.get<Report>(`/api/public/reports/${encodeURIComponent(token)}`)),
};

export const notificationApi = {
  list: () => data(http.get<NotificationPage>("/api/notifications")),
  unreadCount: () => data(http.get<{ unreadCount: number }>("/api/notifications/unread-count")),
  markRead: (id: number) => done(http.post(`/api/notifications/${id}/read`)),
  markAllRead: () => done(http.post("/api/notifications/read-all")),
};

export interface UserQuery {
  role?: Role;
  pending?: boolean;
  q?: string;
  page: number;
  size: number;
}

export const adminApi = {
  stats: () => data(http.get<AdminStats>("/api/admin/stats")),
  users: (query: UserQuery) => data(http.get<PageResponse<User>>("/api/admin/users", { params: query })),
  approve: (id: number) => data(http.post<User>(`/api/admin/users/${id}/approve`)),
  revokeApproval: (id: number) => data(http.post<User>(`/api/admin/users/${id}/revoke-approval`)),
  deactivate: (id: number) => data(http.post<User>(`/api/admin/users/${id}/deactivate`)),
  activate: (id: number) => data(http.post<User>(`/api/admin/users/${id}/activate`)),
  jobs: (status: JobStatus | undefined, page: number, size: number) =>
    data(http.get<PageResponse<Job>>("/api/admin/jobs", { params: { status, page, size } })),
};
