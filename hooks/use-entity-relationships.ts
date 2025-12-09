import { useQuery } from "@tanstack/react-query";
import { getEntityRelationships } from "@/lib/api-client";

/**
 * Fetch entity relationships/connections
 */
export function useEntityRelationships(entityId: string) {
  return useQuery({
    queryKey: ["entity-relationships", entityId],
    queryFn: () => getEntityRelationships(entityId),
    staleTime: 2 * 60 * 1000,
  });
}

