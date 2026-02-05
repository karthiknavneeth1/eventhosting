 import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
 import { registrationsApi, TeamData } from "@/lib/api";
 import { toast } from "sonner";
 
 export function useMyRegistrations() {
   return useQuery({
     queryKey: ["registrations", "me"],
     queryFn: () => registrationsApi.getMyRegistrations(),
   });
 }
 
 export function useEventRegistrations(eventId: string) {
   return useQuery({
     queryKey: ["registrations", "event", eventId],
     queryFn: () => registrationsApi.getEventRegistrations(eventId),
     enabled: !!eventId,
   });
 }
 
 export function useRegisterForEvent() {
   const queryClient = useQueryClient();
 
   return useMutation({
     mutationFn: ({ eventId, teamData }: { eventId: string; teamData?: TeamData }) =>
       registrationsApi.register(eventId, teamData),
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
 
 export function getExportUrl(eventId: string, format: "csv" | "excel") {
   return registrationsApi.exportData(eventId, format);
 }