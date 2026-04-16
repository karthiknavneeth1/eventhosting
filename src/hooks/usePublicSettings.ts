import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

/**
 * Shared hook for public settings – deduplicates the /settings/public call
 * that was previously made independently by MaintenanceGuard, HeroSection,
 * and NotificationPopup (3 parallel fetches of the same data).
 *
 * React Query ensures only ONE network request is made and the result is
 * shared across all consumers via the "public-settings" query key.
 */
export function usePublicSettings() {
  return useQuery({
    queryKey: ["public-settings"],
    queryFn: () => apiRequest<Record<string, string>>("/settings/public"),
    staleTime: 60_000,       // fresh for 1 min
    refetchInterval: 120_000, // background poll every 2 min
  });
}
