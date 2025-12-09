import { useQuery } from "@tanstack/react-query";
import { getEntityAuditLog } from "@/lib/api-client";

/**
 * Fetch entity audit log
 */
export function useEntityAuditLog(entityId: string) {
  return useQuery({
    queryKey: ["entity-audit-log", entityId],
    queryFn: () => getEntityAuditLog(entityId),
    staleTime: 5 * 60 * 1000,
  });
}

