import { inter } from "../fonts";

function Bar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />;
}

function FiltersSkeleton() {
  return (
    <div className="hidden max-w-sm shrink-0 rounded-2xl border border-mist-200 bg-gray-100 p-4 shadow-sm md:flex md:flex-col md:gap-5 md:p-5 lg:w-80 lg:p-6">
      <Bar className="h-8 w-28" />
      <hr />
      <Bar className="h-4 w-20" />
      <div className="space-y-3 pb-2">
        <div className="flex items-center gap-4">
          <Bar className="size-5 rounded-full" />
          <Bar className="h-5 w-36" />
        </div>
        <div className="flex items-center gap-4">
          <Bar className="size-5 rounded-full" />
          <Bar className="h-5 w-40" />
        </div>
      </div>
      <hr />
      <Bar className="h-4 w-24" />
      <div className="space-y-3 pb-2">
        <div className="flex items-center gap-4">
          <Bar className="size-5" />
          <Bar className="h-5 w-32" />
        </div>
        <div className="flex items-center gap-4">
          <Bar className="size-5" />
          <Bar className="h-5 w-20" />
        </div>
      </div>
      <hr />
      <Bar className="h-4 w-16" />
      <Bar className="h-11 w-full rounded-xl" />
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="mb-4 flex gap-4 rounded-2xl border border-mist-200 bg-white p-4 shadow-sm">
      <Bar className="size-24 shrink-0 rounded-xl" />
      <div className="flex flex-1 flex-col gap-3">
        <Bar className="h-5 w-2/3" />
        <Bar className="h-4 w-1/2" />
        <Bar className="h-4 w-1/3" />
        <div className="mt-auto flex justify-between">
          <Bar className="h-6 w-24" />
          <Bar className="h-8 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className={`${inter.className} mx-auto flex-1 w-full px-4 md:py-8 sm:px-6 lg:px-10 xl:px-12 2xl:px-16`}>
      <div className="hidden md:flex min-w-0 justify-between">
        <Bar className="h-10 w-72" />
      </div>

      <div className="p-3 flex flex-col gap-4 md:flex-row md:items-start">
        <FiltersSkeleton />

        <Bar className="h-10 w-full md:hidden" />

        <div className="flex-1 min-w-0 md:pl-4 lg:pl-10">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Bar key={i} className="size-9" />
        ))}
      </div>
    </div>
  );
}