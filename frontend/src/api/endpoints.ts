import { http } from "./http";
import type {
  AuthResponse,
  ChangePasswordRequest,
  CheckType,
  CreateItemRequest,
  CreateJobRequest,
  InspectionItem,
  Job,
  LoginRequest,
  PackageInfo,
  RegisterRequest,
  Report,
  UpdateProfileRequest,
  User,
} from "./types";

const data = <T,>(p: Promise<{ data: T }>) => p.then((r) => r.data);

/** JSON as a multipart part, which Spring binds via @RequestPart. */
const jsonPart = (value: unknown) => new Blob([JSON.stringify(value)], { type: "application/json" });

export const authApi = {
  login: (body: LoginRequest) => data(http.post<AuthResponse>("/api/auth/login", body)),
  register: (body: RegisterRequest) => data(http.post<AuthResponse>("/api/auth/register", body)),
};

export const userApi = {
  me: () => data(http.get<User>("/api/users/me")),
  update: (body: UpdateProfileRequest) => data(http.put<User>("/api/users/me", body)),
  changePassword: (body: ChangePasswordRequest) => http.put("/api/users/me/password", body).then(() => undefined),
  uploadPhoto: (file: File) => {
    const form = new FormData();
    form.append("photo", file);
    return data(http.post<User>("/api/users/me/photo", form));
  },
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
  deleteItem: (jobId: number, itemId: number) =>
    http.delete(`/api/jobs/${jobId}/items/${itemId}`).then(() => undefined),
  completeCheck: (jobId: number, checkType: CheckType) =>
    data(http.post<Job>(`/api/jobs/${jobId}/checks/${checkType}/complete`)),
  report: (jobId: number) => data(http.get<Report>(`/api/jobs/${jobId}/report`)),
};
