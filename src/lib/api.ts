import { encryptPayload } from "./crypto";

// API Configuration
const getBaseApiUrl = () => {
  // Use VITE_API_URL from .env if it exists, otherwise fallback to root /api
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl;

  if (import.meta.env.DEV) {
    return "http://localhost:3001/api";
  }

  // Production fallback if ENV is missing
  return "https://krivvas.in/api";
};

export const API_URL = getBaseApiUrl();

export const getMediaUrl = (path: string | undefined | null) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  // Get the server root by removing /api from the end of API_URL
  const serverBase = API_URL.endsWith('/api') ? API_URL.slice(0, -4) : API_URL;

  // Ensure path starts with slash
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  // If the path already starts with /uploads, don't prepend it again
  if (cleanPath.startsWith("/uploads/")) {
    return `${serverBase}${cleanPath}`;
  }

  // Fallback: prepend /uploads for relative database paths
  return `${serverBase}/uploads${cleanPath}`;
};

// Generic API request handler
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("auth_token");

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ payload: encryptPayload({ email, password }) }),
    }),

  register: (data: RegisterData) =>
    apiRequest<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
  },

  getProfile: () => apiRequest<{ user: User }>("/auth/me").then((res) => res.user),
};

// Events API
export const eventsApi = {
  getAll: (params?: EventFilters & { admin?: string; page?: number; limit?: number }) => {
    const query = params ? `?${new URLSearchParams(Object.entries(params || {}).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : "";
    return apiRequest<{ events: Event[]; pagination: PaginationMetadata }>(`/events${query}`);
  },

  getById: (id: string) => apiRequest<Event>(`/events/${id}`),

  create: (data: CreateEventData) =>
    apiRequest<Event>("/events", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<CreateEventData>) =>
    apiRequest<Event>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<void>(`/events/${id}`, { method: "DELETE" }),
};

export interface PaginationMetadata {
  total: number;
  pages: number;
  currentPage: number;
  limit: number;
}

export interface RegistrationFilters {
  page?: number;
  limit?: number;
  search?: string;
  eventId?: string;
  paymentStatus?: string;
  registrationStatus?: string;
}

// Registrations API
export const registrationsApi = {
  register: (eventId: string, registrationType?: string, teamData?: TeamData) =>
    apiRequest<Registration>("/registrations", {
      method: "POST",
      body: JSON.stringify({ eventId, registrationType, ...teamData }),
    }),

  getMyRegistrations: () => apiRequest<Registration[]>("/registrations/me"),

  getById: (id: string) => apiRequest<Registration>(`/registrations/${id}`),

  getAllRegistrations: (params?: RegistrationFilters) => {
    const query = params ? `?${new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : "";
    return apiRequest<{ registrations: Registration[]; pagination: PaginationMetadata }>(`/registrations/all${query}`);
  },

  getEventRegistrations: (eventId: string, params?: { page?: number; limit?: number; search?: string }) => {
    const query = params ? `?${new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : "";
    return apiRequest<{ registrations: Registration[]; pagination: PaginationMetadata }>(`/registrations/event/${eventId}${query}`);
  },

  checkIn: (registrationId: string) => apiRequest<{ message: string, registration?: Registration }>(`/registrations/${registrationId}/checkin`, {
    method: "POST",
  }),

  submitOfflinePayment: (registrationId: string, data: { transactionId: string, paymentProofImage?: string }) =>
    apiRequest<{ message: string }>("/registrations/submit-offline", {
      method: "POST",
      body: JSON.stringify({ registrationId, ...data }),
    }),

  verifyOfflinePayment: (registrationId: string, status: "completed" | "failed", rejectionReason?: string) =>
    apiRequest<Registration & { User: User; Event: Event }>("/registrations/verify-offline", {
      method: "POST",
      body: JSON.stringify({ registrationId, status, rejectionReason }),
    }),

  update: (id: string, data: Record<string, unknown>) =>
    apiRequest<Registration>(`/registrations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<{ message: string }>(`/registrations/${id}`, {
      method: "DELETE",
    }),

  exportData: (eventId: string, format: "csv" | "excel") =>
    `${API_URL}/registrations/export/${eventId}?format=${format}`
};

export interface Feedback {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  User?: {
    name: string;
  };
  Event?: {
    title: string;
  };
}

export const feedbackApi = {
  submit: (data: { eventId: string; rating: number; comment: string }) =>
    apiRequest<{ message: string }>("/feedback", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getForEvent: (eventId: string) =>
    apiRequest<Feedback[]>(`/feedback/event/${eventId}`),
  getAll: () =>
    apiRequest<Feedback[]>("/feedback/all"),
  delete: (id: number) =>
    apiRequest<{ message: string }>(`/feedback/${id}`, {
      method: "DELETE",
    }),
};

// Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "event_admin" | "super_admin" | "accounts" | "coordinator" | "developer";
  degree?: string;
  department?: string;
  year?: string;
  collegeName?: string;
  phoneNumber?: string;
  registrationCount?: number;
  paidCount?: number;
  pendingCount?: number;
  AssignedEvents?: { id: string; title: string }[];
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  degree?: string;
  department?: string;
  year?: string;
  collegeName?: string;
  phoneNumber?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: "solo" | "team";
  eventType: string;
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  capacity: number;
  currentRegistrations: number;
  minTeamSize: number;
  maxTeamSize: number;
  rules?: string[];
  schedule?: { time: string; activity: string }[];
  fees: number;
  isActive: boolean;
  posterImage?: string;
  bannerImage?: string;
  isOnline?: boolean;
  isShowcase?: boolean;
  Coordinators?: User[];
  EventCoordinators?: Coordinator[];
}

export interface CreateEventData {
  title: string;
  description: string;
  category: "solo" | "team";
  eventType: string;
  venue: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  capacity: number;
  minTeamSize: number;
  maxTeamSize: number;
  rules?: string[];
  schedule?: { time: string; activity: string }[];
  fees: number;
  isActive?: boolean;
  isOnline?: boolean;
  isShowcase?: boolean;
  posterImage?: string;
  bannerImage?: string;
  staffIds?: string[];
}

export interface EventFilters {
  category?: string;
  date?: string;
  search?: string;
  admin?: string;
}

export interface Registration {
  id: string;
  ticketId: string;
  eventId: string;
  UserId: string;
  registrationType: "solo" | "team";
  TeamId?: string;
  paymentStatus: "pending" | "completed" | "failed" | "pending_verification";
  paymentAmount: number;
  paymentMethod?: "online" | "offline";
  transactionId?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  registrationStatus: "registered" | "checked_in" | "completed" | "cancelled";
  qrCode?: string;
  paymentProofImage?: string;
  rejectionReason?: string;
  registeredAt: string;
  checkedInAt?: string;
  checkedInBy?: string;
  CheckInStaff?: { name: string };
  Event?: Event;
  User?: User;
  Team?: {
    id?: string;
    teamName: string;
    status: string;
    members?: string | TeamMember[];
  };
}

export interface TeamMember {
  name: string;
  email: string;
  department: string;
  collegeName: string;
}

export interface TeamData {
  teamName: string;
  members: TeamMember[];
}

export interface Coordinator {
  id: string;
  name: string;
  email: string;
  phone?: string;
  photo: string | null;
  role: string | null;
  order: number;
  showOnHome?: boolean;
}

// Coordinators API
export const getCoordinators = () => apiRequest<Coordinator[]>("/coordinators");
export const getPublicCoordinators = () => apiRequest<Coordinator[]>("/coordinators/public");

export const createCoordinator = (data: Partial<Coordinator>) =>
  apiRequest<Coordinator>("/coordinators", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCoordinator = (id: string, data: Partial<Coordinator>) =>
  apiRequest<Coordinator>(`/coordinators/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCoordinator = (id: string) =>
  apiRequest<{ message: string }>(`/coordinators/${id}`, {
    method: "DELETE",
  });

// Sponsors API
export interface Sponsor {
  id: string;
  name: string;
  logo: string | null;
  tier: 'title' | 'gold' | 'silver' | 'bronze';
  website: string | null;
  order: number;
  isActive: boolean;
}

export const getSponsors = () => apiRequest<Sponsor[]>("/sponsors");
export const getPublicSponsors = () => apiRequest<Sponsor[]>("/sponsors/public");

export const createSponsor = (data: Partial<Sponsor>) =>
  apiRequest<Sponsor>("/sponsors", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSponsor = (id: string, data: Partial<Sponsor>) =>
  apiRequest<Sponsor>(`/sponsors/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteSponsor = (id: string) =>
  apiRequest<{ message: string }>(`/sponsors/${id}`, {
    method: "DELETE",
  });

// Payment API
export const paymentApi = {
  getRazorpayStats: () => apiRequest<{
    stats: {
      total_count: number;
      total_amount: number;
      captured: number;
      failed: number;
      refunded: number;
    },
    payments: RazorpayPaymentStats[]
  }>("/payments/stats"),

  getRazorpayKey: () => apiRequest<{ key: string }>("/payments/key"),

  createOrder: (registrationId: string) =>
    apiRequest<{
      id: string;
      orderId: string;
      amount: number;
      currency: string;
      key: string;
    }>("/payments/create-order", {
      method: "POST",
      body: JSON.stringify({ registrationId }),
    }),

  verifyPayment: (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    apiRequest<{ message: string }>("/payments/verify", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

export interface RazorpayPaymentStats {
  id: string;
  email: string;
  amount: number;
  status: string;
  method: string;
  created_at: number;
}

// Settings API
export const settingsApi = {
  getPublic: () => apiRequest<Record<string, string>>("/settings/public"),
  trackVisit: (data: { path: string; referrer: string; userId?: string | number }) =>
    apiRequest<{ success: boolean }>("/settings/track-visit", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getAll: () => apiRequest<Record<string, string>>("/settings"),
  update: (settings: Record<string, string>) =>
    apiRequest<{ message: string }>("/settings", {
      method: "POST",
      body: JSON.stringify({ settings }),
    }),
};

// Admin API
export const adminApi = {
  getUsers: () => apiRequest<User[]>("/admin/users"),
};
// Email API
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLog {
  id: string;
  recipientEmail: string;
  subject: string;
  status: 'sent' | 'failed' | 'opened' | 'clicked';
  messageId: string | null;
  error: string | null;
  sentAt: string;
  templateId: string | null;
  userId: string | null;
  EmailTemplate?: { name: string };
  User?: { name: string; email: string };
}

export interface UserGroup {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const emailsApi = {
  getTemplates: () => apiRequest<EmailTemplate[]>("/emails/templates"),
  getTemplateById: (id: string) => apiRequest<EmailTemplate>(`/emails/templates/${id}`),
  createTemplate: (data: Partial<EmailTemplate>) =>
    apiRequest<EmailTemplate>("/emails/templates", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateTemplate: (id: string, data: Partial<EmailTemplate>) =>
    apiRequest<EmailTemplate>(`/emails/templates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteTemplate: (id: string) =>
    apiRequest<{ message: string }>(`/emails/templates/${id}`, {
      method: "DELETE",
    }),
  getLogs: (params?: { page?: number; limit?: number }) => {
    const query = params ? `?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}` : "";
    return apiRequest<{
      total: number;
      pages: number;
      currentPage: number;
      logs: EmailLog[];
    }>(`/emails/logs${query}`);
  },
  sendBulk: (data: {
    templateId?: string;
    paymentStatus?: string;
    eventId?: string;
    customSubject?: string;
    customBody?: string;
    groupId?: string;
    recipientIds?: string[];
  }) =>
    apiRequest<{ message: string; recipientCount: number }>("/emails/bulk-send", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Groups
  getGroups: () => apiRequest<UserGroup[]>("/emails/groups"),
  createGroup: (data: Partial<UserGroup>) =>
    apiRequest<UserGroup>("/emails/groups", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getGroupMembers: (id: string) => apiRequest<User[]>(`/emails/groups/${id}/members`),
  addMembers: (id: string, userIds: string[]) =>
    apiRequest<{ message: string }>(`/emails/groups/${id}/members`, {
      method: "POST",
      body: JSON.stringify({ userIds }),
    }),
  removeMembers: (id: string, userIds: string[]) =>
    apiRequest<{ message: string }>(`/emails/groups/${id}/members`, {
      method: "DELETE",
      body: JSON.stringify({ userIds }),
    }),
  deleteGroup: (id: string) =>
    apiRequest<{ message: string }>(`/emails/groups/${id}`, {
      method: "DELETE",
    }),
};
