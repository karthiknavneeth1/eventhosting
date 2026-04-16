import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { registrationsApi, TeamData, RegistrationFilters } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "./useAuth";

export function useMyRegistrations() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["registrations", "me", user?.id],
    queryFn: () => registrationsApi.getMyRegistrations(),
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAllRegistrations(filters: RegistrationFilters = {}) {
  return useQuery({
    queryKey: ["registrations", "all", filters],
    queryFn: () => registrationsApi.getAllRegistrations(filters),
    placeholderData: keepPreviousData,
  });
}

export function useEventRegistrations(eventId: string, params: { page?: number; limit?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ["registrations", "event", eventId, params],
    queryFn: () => registrationsApi.getEventRegistrations(eventId, params),
    enabled: !!eventId,
    placeholderData: keepPreviousData,
  });
}

export function useRegisterForEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, registrationType, teamData }: { eventId: string; registrationType?: string; teamData?: TeamData }) =>
      registrationsApi.register(eventId, registrationType, teamData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Successfully registered for event!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to register for event");
    },
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationId: string) => registrationsApi.checkIn(registrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      toast.success("Check-in successful!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Check-in failed");
    },
  });
}

export function useUpdateRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      registrationsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      toast.success("Registration updated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update registration");
    },
  });
}

export function useDeleteRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationId: string) => registrationsApi.delete(registrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Registration deleted and archived successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete registration");
    },
  });
}

export function useVerifyOfflinePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ registrationId, status, rejectionReason }: { registrationId: string; status: "completed" | "failed"; rejectionReason?: string }) =>
      registrationsApi.verifyOfflinePayment(registrationId, status, rejectionReason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["registrations"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success(`Payment marked as ${variables.status === 'completed' ? 'Verified' : 'Failed'}`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to verify payment");
    },
  });
}

export function getExportUrl(eventId: string, format: "csv" | "excel") {
  return registrationsApi.exportData(eventId, format);
}
