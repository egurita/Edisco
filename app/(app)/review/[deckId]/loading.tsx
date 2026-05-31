import { Skeleton } from "@/components/ui/skeleton";

export default function ReviewDeckLoading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}
