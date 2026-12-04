import { Skeleton } from '@/components/ui/page';
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <Skeleton className="h-44 rounded-[24px]" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-[32px]" />
        <Skeleton className="h-72 rounded-[32px]" />
        <Skeleton className="hidden h-72 rounded-[32px] lg:block" />
      </div>
    </div>
  );
}
