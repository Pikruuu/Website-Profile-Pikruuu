export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-3 pb-2">
        <span className="h-3 w-24 animate-pulse rounded bg-cms-ink/10" />
        <span className="h-8 w-64 animate-pulse rounded bg-cms-ink/10" />
        <span className="h-3 w-full max-w-xl animate-pulse rounded bg-cms-ink/10" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-[12px] border border-cms-line bg-cms-surface p-5 shadow-control"
          >
            <span className="block h-3 w-20 animate-pulse rounded bg-cms-ink/10" />
            <span className="mt-4 block h-8 w-12 animate-pulse rounded bg-cms-ink/10" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            className="block h-20 w-full animate-pulse rounded-[12px] border border-cms-line bg-cms-surface"
          />
        ))}
      </div>
      <span className="sr-only">Loading dashboard...</span>
    </div>
  );
}
