// Mirrors the backend DTOs (com.inspecio.*.…Dtos). Keep in sync when the API changes.

export type Role = "CLIENT" | "INSPECTOR";
export type PackageType = "BASIC" | "STANDARD" | "PREMIUM";
export type JobStatus = "LISTED" | "ACCEPTED" | "INITIAL_CHECK_DONE" | "COMPLETED" | "CANCELLED";
export type PaymentMethod = "UPI" | "CARD" | "NET_BANKING";
export type PaymentStatus = "PAID" | "REFUNDED";
export type CheckType = "INITIAL" | "FINAL";
export type Condition = "GOOD" | "FAIR" | "POOR";
export type Outcome = "IMPROVED" | "UNCHANGED" | "DETERIORATED" | "NEW_FINDING";

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  role: Role;
  employeeNo: string | null;
  photoUrl: string | null;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  phone: string;
  address: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface PackageInfo {
  code: PackageType;
  name: string;
  description: string;
  basePrice: number;
  pricePerPlace: number;
  customPlaces: boolean;
  features: string[];
}

export interface Party {
  id: number;
  fullName: string;
  email: string | null;
  phone: string | null;
  photoUrl: string | null;
  employeeNo: string | null;
}

export interface Payment {
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
  paidAt: string;
}

export interface Job {
  id: number;
  packageType: PackageType;
  packageName: string;
  status: JobStatus;
  address: string;
  gpsLink: string | null;
  notes: string | null;
  places: string[];
  price: number;
  client: Party;
  inspector: Party | null;
  images: { id: number; url: string }[];
  payment: Payment | null;
  postedAt: string;
  acceptedAt: string | null;
  initialCheckCompletedAt: string | null;
  finalCheckCompletedAt: string | null;
  cancelledAt: string | null;
}

export interface CreateJobRequest {
  packageType: PackageType;
  address: string;
  gpsLink?: string;
  notes?: string;
  places: string[];
  paymentMethod: PaymentMethod;
}

export interface InspectionItem {
  id: number;
  checkType: CheckType;
  initialItemId: number | null;
  itemName: string;
  condition: Condition;
  description: string;
  remark: string | null;
  photoUrl: string | null;
  createdAt: string;
}

export interface CreateItemRequest {
  checkType: CheckType;
  initialItemId?: number | null;
  itemName?: string;
  condition: Condition;
  description: string;
  remark?: string;
}

export interface ReportRow {
  itemName: string;
  initial: InspectionItem | null;
  last: InspectionItem | null;
  assessment: string;
  assessmentLabel: string;
  outcome: Outcome;
}

export interface Report {
  job: Job;
  rows: ReportRow[];
  summary: {
    totalItems: number;
    improved: number;
    unchanged: number;
    deteriorated: number;
    newFindings: number;
  };
  generatedAt: string;
}

/** RFC 9457 problem document returned by the API for every error. */
export interface ProblemDetail {
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string>;
}
