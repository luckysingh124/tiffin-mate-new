import { Skeleton } from '@/components/ui/page';
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading kitchens">
      <div className="h-72 bg-brand-600" />
      <div className="mx-auto mt-10 grid max-w-[1200px] gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-72 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
