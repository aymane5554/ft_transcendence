export default function PublicPhSkeleton() {
  return (
    <main className="flex-1 bg-(--background) text-(--text-(--tertiary))">
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-10 sm:px-8 lg:pt-14">
        <section className="border-b border-(--borders) pb-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <SkeletonBlock className="h-20 w-20 shrink-0 rounded-xl sm:h-28 sm:w-28" />
              <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
                <SkeletonBlock className="h-9 w-48 rounded-md sm:h-12 sm:w-72" />
                <SkeletonBlock className="h-5 w-56 rounded-md sm:w-72" />
              </div>
            </div>
            <SkeletonBlock className="h-11 w-full rounded-lg sm:w-44" />
          </div>
        </section>

        <div className="grid gap-8 pt-10 lg:grid-cols-[1fr_1.15fr]">
          <section className="custom-border bg-white p-6 sm:p-8">
            <SkeletonSectionHeader width="w-44" />
            <div className="mt-2 divide-y divide-(--borders)">
              <SkeletonDetail valueWidth="w-36" />
              <SkeletonDetail valueWidth="w-52" />
              <SkeletonDetail valueWidth="w-40" />
              <SkeletonDetail valueWidth="w-44" />
            </div>
            <SkeletonBlock className="mt-7 h-12 w-full rounded-md" />
          </section>

          <section className="custom-border overflow-hidden bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <SkeletonSectionHeader width="w-28" />
              <SkeletonBlock className="h-5 w-24 rounded-md" />
            </div>
            <SkeletonBlock className="mt-6 h-64 w-full rounded-lg sm:h-80" />
            <SkeletonBlock className="mt-3 h-4 w-44 rounded-md" />
            <SkeletonBlock className="mt-2 h-3 w-36 rounded-md" />
          </section>
        </div>

        <section className="custom-border mt-8 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-(--borders) pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <SkeletonBlock className="h-10 w-10 rounded-lg" />
              <div className="flex flex-col gap-2">
                <SkeletonBlock className="h-6 w-52 rounded-md" />
                <SkeletonBlock className="h-4 w-40 rounded-md" />
              </div>
            </div>
            <SkeletonBlock className="h-6 w-28 rounded-full" />
          </div>
          <div className="grid gap-3 pt-5 sm:grid-cols-2">
            <SkeletonBlock className="h-20 w-full rounded-lg" />
            <SkeletonBlock className="h-20 w-full rounded-lg" />
          </div>
        </section>

        <section className="custom-border mt-8 bg-white p-6 sm:p-8">
          <SkeletonSectionHeader width="w-40" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonBlock className="h-40 w-full rounded-lg" />
            <SkeletonBlock className="h-40 w-full rounded-lg" />
            <SkeletonBlock className="h-40 w-full rounded-lg" />
          </div>
        </section>
      </div>
    </main>
  );
}

function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse bg-gray-200 ${className}`} />;
}

function SkeletonSectionHeader({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-3">
      <SkeletonBlock className="h-5 w-5 shrink-0 rounded-full" />
      <SkeletonBlock className={`h-6 rounded-md sm:h-7 ${width}`} />
    </div>
  );
}

function SkeletonDetail({ valueWidth }: { valueWidth: string }) {
  return (
    <div className="flex gap-3 py-5">
      <SkeletonBlock className="mt-0.5 h-5 w-5 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="h-4 w-24 rounded" />
        <SkeletonBlock className={`h-4 rounded ${valueWidth}`} />
      </div>
    </div>
  );
}