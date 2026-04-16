import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { useToast } from "./use-toast";
import { useAuth } from "./useAuth";

export const useAnalytics = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'event_admin' || user?.role === 'accounts';

  return useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const response = await apiRequest("/admin/analytics");
      return response;
    },
    enabled: isAdmin
  });
};

export interface TrafficLog {
  id: number;
  ip: string;
  userAgent: string;
  path: string;
  referrer: string;
  userId: string | null;
  createdAt: string;
  User?: {
    name: string;
    email: string;
  };
}

export const useTrafficLogs = (page: number = 1, limit: number = 10) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'event_admin' || user?.role === 'accounts';

  return useQuery({
    queryKey: ["traffic-logs", page, limit],
    queryFn: async () => {
      const response = await apiRequest(`/admin/traffic-logs?page=${page}&limit=${limit}`);
      return response as {
        logs: TrafficLog[];
        total: number;
        pages: number;
        currentPage: number;
      };
    },
    enabled: isAdmin
  });
};

export const useAllUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await apiRequest("/admin/users");
      return response;
    }
  });
};

export const useDeletedRegistrations = () => {
  return useQuery({
    queryKey: ["deleted-registrations"],
    queryFn: async () => {
      const response = await apiRequest("/admin/deleted-registrations");
      return response;
    }
  });
};

export const useCoordinators = () => {
  return useQuery({
    queryKey: ["coordinators"],
    queryFn: async () => {
      const response = await apiRequest("/coordinators");
      return response;
    }
  });
};

export interface UserFlow {
  ip: string;
  userAgent: string;
  user: { name: string; email: string } | null;
  startTime: string;
  lastHit: string;
  flow: { path: string; time: string }[];
}

export const useUserFlows = (days: number = 3, search: string = "") => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'developer';

  return useQuery({
    queryKey: ["user-flows", days, search],
    queryFn: async () => {
      const response = await apiRequest(`/admin/user-flows?days=${days}&search=${search}`);
      return response as UserFlow[];
    },
    enabled: isAdmin
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest(`/admin/users/${userId}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast({
        title: "Success",
        description: "User and all associated data deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });
};
