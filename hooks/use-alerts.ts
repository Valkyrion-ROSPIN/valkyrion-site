import { useQuery } from "@tanstack/react-query";
import { getAlerts, getAlertById } from "@/lib/api-client";

/**
 * Fetch all alerts with optional filters
 */
export function useAlerts(params?: {
  severity?: string;
  category?: string;
  timeFrom?: string;
  timeTo?: string;
}) {
  return useQuery({
    queryKey: ["alerts", params],
    queryFn: () => getAlerts(params),
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

/**
 * Fetch a single alert by ID
 */
export function useAlert(id: string) {
  return useQuery({
    queryKey: ["alert", id],
    queryFn: () => getAlertById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

