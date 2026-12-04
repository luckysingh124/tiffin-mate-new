export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading kitchen">
      <div className="h-80 animate-pulse bg-subtle" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_24rem]">
        <div className="h-72 animate-pulse rounded-2xl bg-subtle" />
        <div className="h-96 animate-pulse rounded-2xl bg-subtle" />
      </div>
    </div>
  );
}
