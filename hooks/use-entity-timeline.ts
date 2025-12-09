import { useQuery } from "@tanstack/react-query";
import { getEntityTimeline } from "@/lib/api-client";

/**
 * Fetch entity timeline/activity history
 */
export function useEntityTimeline(entityId: string) {
  return useQuery({
    queryKey: ["entity-timeline", entityId],
    queryFn: () => getEntityTimeline(entityId),
    staleTime: 1 * 60 * 1000,
  });
}

