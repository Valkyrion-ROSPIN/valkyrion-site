import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/api-client";

export function useCurrentUser() {
  const { status } = useSession();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    enabled: status === "authenticated",
    staleTime: 5 * 60 * 1000,
  });

  return {
    user: user || null,
    isLoading: isLoading || status === "loading",
    isAuthenticated: status === "authenticated",
  };
}

