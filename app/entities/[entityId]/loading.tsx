import { Skeleton } from "@/components/ui/skeleton";

export default function EntityLoading() {
  return (
    <div className="flex h-full w-full flex-col bg-background">
      {/* Header Skeleton */}
      <div className="border-b border-border bg-card/30 p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="flex flex-1 gap-4 p-6">
        {/* Left sidebar skeleton */}
        <div className="w-64 space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        {/* Main content skeleton */}
        <div className="flex-1 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>

        {/* Right panel skeleton */}
        <div className="w-80 space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    </div>
  );
}