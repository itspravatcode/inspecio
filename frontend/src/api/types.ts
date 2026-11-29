// Mirrors the backend DTOs (com.inspecio.*.…Dtos). Keep in sync when the API changes.

export type Role = "CLIENT" | "INSPECTOR" | "ADMIN";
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
  emailVerified: boolean;
  inspectorVerified: boolean;
  active: boolean;
  rating: number | null;
  reviewCount: number;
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
  role: Exclude<Role, "ADMIN">;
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
  rating: number | null;
  reviewCount: number;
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
  visits: Visit[];
  review: JobReview | null;
  shareToken: string | null;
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
  preferredVisitAt?: string;
}

export type VisitStatus = "PROPOSED" | "CONFIRMED";

export interface Visit {
  checkType: CheckType;
  scheduledAt: string;
  status: VisitStatus;
  proposedBy: Role;
  note: string | null;
}

export interface JobReview {
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface InspectorProfile {
  id: number;
  fullName: string;
  photoUrl: string | null;
  employeeNo: string | null;
  memberSince: string;
  rating: number | null;
  reviewCount: number;
  reviews: { rating: number; comment: string | null; clientFirstName: string; createdAt: string }[];
}

export type NotificationType =
  | "JOB_ACCEPTED"
  | "VISIT_PROPOSED"
  | "VISIT_CONFIRMED"
  | "INITIAL_CHECK_SUBMITTED"
  | "REPORT_READY"
  | "REVIEW_RECEIVED"
  | "ACCOUNT_VERIFIED"
  | "ACCOUNT_DEACTIVATED";

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  jobId: number | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  unreadCount: number;
}

export interface ShareInfo {
  token: string;
  sharedAt: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminStats {
  clients: number;
  inspectors: number;
  pendingInspectors: number;
  jobsByStatus: Record<JobStatus, number>;
  revenue: number;
  averageRating: number | null;
  reviewCount: number;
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
