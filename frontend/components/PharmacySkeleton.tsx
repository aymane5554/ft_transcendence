export default function PharmacySkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading pharmacy profile"
      className="flex flex-1 flex-col"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-12 pt-6 sm:px-8 lg:mt-8 lg:gap-0 lg:px-16 lg:pb-16 lg:pt-0">
        <div className="custom-border flex w-full flex-col items-center justify-between gap-6 p-4 sm:flex-row sm:p-6">
          <div className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
            <SkeletonBlock className="h-24 w-24 shrink-0 rounded-lg sm:h-30 sm:w-30" />
            <div className="flex w-full flex-col items-center gap-3 sm:items-start">
              <SkeletonBlock className="h-8 w-48 rounded-md sm:w-64" />
              <SkeletonBlock className="h-4 w-32 rounded-md" />
              <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
                <SkeletonBlock className="h-10 w-32 rounded-lg" />
                <SkeletonBlock className="h-10 w-32 rounded-lg" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid w-full gap-8 lg:mt-8 lg:grid-cols-[3fr_2fr]">
          <div className="custom-border flex w-full flex-col gap-5 p-4 sm:p-6">
            <SkeletonSectionHeader width="w-40" />
            <div className="flex flex-col gap-5">
              <SkeletonInfoRow valueWidth="w-40" />
              <SkeletonInfoRow valueWidth="w-48" />
              <SkeletonInfoRow valueWidth="w-24" />
              <SkeletonInfoRow valueWidth="w-28" />
              <SkeletonInfoRow valueWidth="w-44" />
              <SkeletonInfoRow valueWidth="w-32" />
            </div>
          </div>

          <div className="custom-border flex w-full flex-col overflow-hidden p-4 sm:p-6">
            <SkeletonSectionHeader width="w-44" />
            <SkeletonBlock className="mt-5 h-64 w-full rounded-lg sm:h-80" />
            <SkeletonBlock className="mt-3 h-4 w-36 rounded-md" />
          </div>
        </div>

        <div className="custom-border mt-8 flex w-full flex-col gap-5 p-4 sm:p-6">
          <SkeletonSectionHeader width="w-40" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonBlock className="h-12 w-full rounded-lg" />
            <SkeletonBlock className="h-12 w-full rounded-lg" />
          </div>
        </div>

        <div className="custom-border mt-8 w-full p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-(--borders) pb-5">
            <SkeletonBlock className="h-5 w-5 rounded-full" />
            <div className="flex flex-col gap-2">
              <SkeletonBlock className="h-6 w-40 rounded-md" />
              <SkeletonBlock className="h-4 w-64 rounded-md" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <SkeletonBlock className="h-24 w-full rounded-lg" />
            <SkeletonBlock className="h-24 w-full rounded-lg" />
            <SkeletonBlock className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </section>
  );
}

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-gray-200 ${className}`}
    />
  );
}

function SkeletonSectionHeader({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-2">
      <SkeletonBlock className="h-5 w-5 shrink-0 rounded-full" />
      <SkeletonBlock className={`h-6 rounded-md sm:h-7 ${width}`} />
    </div>
  );
}


function SkeletonInfoRow({ valueWidth }: { valueWidth: string }) {
  return (
    <div className="flex gap-3">
      <SkeletonBlock className="mt-1 h-4 w-4 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-3.5 w-24 rounded" />
        <SkeletonBlock className={`h-4 rounded ${valueWidth}`} />
      </div>
    </div>
  );
}