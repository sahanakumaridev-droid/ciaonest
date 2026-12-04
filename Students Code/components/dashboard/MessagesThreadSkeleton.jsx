import Skeleton from "@/components/ui/Skeleton";

export default function MessagesThreadSkeleton() {
  return (
    <div className="space-y-3" aria-hidden>
      <div className="flex justify-start">
        <Skeleton className="h-12 w-[min(100%,14rem)] rounded-2xl rounded-bl-md" />
      </div>
      <div className="flex justify-end">
        <Skeleton className="h-16 w-[min(100%,18rem)] rounded-2xl rounded-br-md" />
      </div>
      <div className="flex justify-start">
        <Skeleton className="h-10 w-[min(100%,12rem)] rounded-2xl rounded-bl-md" />
      </div>
    </div>
  );
}
