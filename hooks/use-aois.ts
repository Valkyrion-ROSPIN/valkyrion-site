import { useQuery } from "@tanstack/react-query";
import { getAOIs } from "@/lib/api-client";

/**
 * Fetch all AOIs (Areas of Interest)
 */
export function useAOIs() {
  return useQuery({
    queryKey: ["aois"],
    queryFn: () => getAOIs(),
    staleTime: 10 * 60 * 1000, // 10 minutes - AOIs don't change often
  });
}


