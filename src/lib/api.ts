 // API Configuration - Update BASE_URL to your Express backend
 const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
 
 // Generic API request handler
 async function apiRequest<T>(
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
 
   const response = await fetch(`${BASE_URL}${endpoint}`, config);
 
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
       body: JSON.stringify({ email, password }),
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
 
   getProfile: () => apiRequest<User>("/auth/profile"),
 };
 
 // Events API
 export const eventsApi = {
   getAll: (params?: EventFilters) => {
     const query = params ? `?${new URLSearchParams(params as Record<string, string>)}` : "";
     return apiRequest<Event[]>(`/events${query}`);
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
 
 // Registrations API
 export const registrationsApi = {
   register: (eventId: string, teamData?: TeamData) =>
     apiRequest<Registration>("/registrations", {
       method: "POST",
       body: JSON.stringify({ eventId, ...teamData }),
     }),
 
   getMyRegistrations: () => apiRequest<Registration[]>("/registrations/me"),
 
   getEventRegistrations: (eventId: string) =>
     apiRequest<Registration[]>(`/registrations/event/${eventId}`),
 
   checkIn: (registrationId: string) =>
     apiRequest<Registration>(`/registrations/${registrationId}/checkin`, {
       method: "POST",
     }),
 
   exportData: (eventId: string, format: "csv" | "excel") =>
     `${BASE_URL}/registrations/export/${eventId}?format=${format}`,
 };
 
 // Types
 export interface User {
   id: string;
   email: string;
   name: string;
   role: "student" | "event_admin" | "super_admin";
   department?: string;
 }
 
 export interface RegisterData {
   email: string;
   password: string;
   name: string;
   department?: string;
 }
 
 export interface Event {
   id: string;
   title: string;
   description: string;
   category: "solo" | "team";
   venue: string;
   date: string;
   time: string;
   capacity: number;
   registrationDeadline: string;
   rules?: string;
   imageUrl?: string;
   registeredCount?: number;
 }
 
 export interface CreateEventData {
   title: string;
   description: string;
   category: "solo" | "team";
   venue: string;
   date: string;
   time: string;
   capacity: number;
   registrationDeadline: string;
   rules?: string;
   imageUrl?: string;
 }
 
 export interface EventFilters {
   category?: string;
   date?: string;
   search?: string;
 }
 
 export interface Registration {
   id: string;
   eventId: string;
   userId: string;
   event?: Event;
   user?: User;
   teamName?: string;
   teamMembers?: string[];
   status: "registered" | "checked_in" | "completed";
   paymentStatus: "pending" | "paid";
   transactionId?: string;
   qrCode?: string;
   createdAt: string;
 }
 
 export interface TeamData {
   teamName: string;
   teamMembers: string[];
 }