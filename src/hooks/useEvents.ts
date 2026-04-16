 import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
 import { eventsApi, EventFilters, CreateEventData } from "@/lib/api";
 import { toast } from "sonner";
 
 export function useEvents(filters?: EventFilters & { admin?: string; page?: number; limit?: number }) {
   return useQuery({
     queryKey: ["events", filters],
     queryFn: () => eventsApi.getAll(filters),
     staleTime: 2 * 60 * 1000, // fresh for 2 minutes – avoids repeat fetches on navigations
     placeholderData: keepPreviousData,
   });
 }
 
 export function useEvent(id: string) {
   return useQuery({
     queryKey: ["event", id],
     queryFn: () => eventsApi.getById(id),
     enabled: !!id,
   });
 }
 
 export function useCreateEvent() {
   const queryClient = useQueryClient();
 
   return useMutation({
     mutationFn: (data: CreateEventData) => eventsApi.create(data),
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["events"] });
       toast.success("Event created successfully!");
     },
     onError: (error: Error) => {
       toast.error(error.message || "Failed to create event");
     },
   });
 }
 
 export function useUpdateEvent() {
   const queryClient = useQueryClient();
 
   return useMutation({
     mutationFn: ({ id, data }: { id: string; data: Partial<CreateEventData> }) =>
       eventsApi.update(id, data),
     onSuccess: (_, { id }) => {
       queryClient.invalidateQueries({ queryKey: ["events"] });
       queryClient.invalidateQueries({ queryKey: ["event", id] });
       toast.success("Event updated successfully!");
     },
     onError: (error: Error) => {
       toast.error(error.message || "Failed to update event");
     },
   });
 }
 
 export function useDeleteEvent() {
   const queryClient = useQueryClient();
 
   return useMutation({
     mutationFn: (id: string) => eventsApi.delete(id),
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["events"] });
       toast.success("Event deleted successfully!");
     },
     onError: (error: Error) => {
       toast.error(error.message || "Failed to delete event");
     },
   });
 }