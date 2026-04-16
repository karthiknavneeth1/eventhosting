import { useQuery } from "@tanstack/react-query";
import { paymentApi } from "@/lib/api";

export function useRazorpayStats() {
  return useQuery({
    queryKey: ["razorpay", "stats"],
    queryFn: () => paymentApi.getRazorpayStats(),
    refetchInterval: 60000, // Refresh every minute
  });
}
