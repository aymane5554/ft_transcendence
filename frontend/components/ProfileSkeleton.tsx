export default function ProfileSkeleton() {
  return (
    <section className="flex flex-col min-h-screen lg:h-screen">
      <div className="w-full h-15 custom-bottom-border shrink-0"></div>
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-16 py-6 lg:py-0 lg:mt-8 flex flex-col gap-8 lg:gap-0 overflow-y-auto lg:overflow-hidden">
        <div className="w-full lg:h-[20%] custom-border p-4 sm:p-6 flex flex-col sm:flex-row items-center sm:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 flex-1 text-center sm:text-left">
            <div
              className="rounded-lg shrink-0 w-24 h-24 sm:w-30 sm:h-30 bg-gray-200 animate-pulse"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-2 items-center sm:items-start w-full sm:w-auto">
              <div className="h-7 sm:h-8 w-40 sm:w-52 rounded-md bg-gray-200 animate-pulse" />
              <div className="h-4 w-28 rounded-md bg-gray-200 animate-pulse" />
              <div className="h-10 w-32 rounded-lg bg-gray-200 animate-pulse mt-1" />
            </div>
          </div>
        </div>

        <div className="w-full lg:h-[40%] lg:mt-8 flex flex-col gap-8 lg:flex-row">
          <div className="w-full lg:w-[60%] lg:h-full custom-border p-4 sm:p-6 flex flex-col gap-5">
            <SkeletonSectionHeader />

            <div className="flex flex-col gap-5 lg:overflow-y-auto">
              <SkeletonInfoRow valueWidth="w-48" />
              <SkeletonInfoRow valueWidth="w-32" />
            </div>
          </div>
          <div className="w-full lg:w-[40%] lg:h-full custom-border p-4 sm:p-6 flex flex-col">
            <div className="h-6 w-32 rounded-md bg-gray-200 animate-pulse mb-2" />
            <SkeletonPreferenceLink />
            <div className="flex items-center gap-3 py-3">
              <div className="h-4.5 w-4.5 rounded-full bg-gray-200 animate-pulse shrink-0" />
              <div className="h-4 w-20 rounded-md bg-gray-200 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SkeletonSectionHeader() {
  return (
    <div className="flex items-center gap-2">
      <div className="h-5 w-5 rounded-full bg-gray-200 animate-pulse shrink-0" />
      <div className="h-6 sm:h-7 w-40 rounded-md bg-gray-200 animate-pulse" />
    </div>
  );
}

function SkeletonInfoRow({ valueWidth = "w-40" }) {
  return (
    <div className="flex gap-3">
      <div className="h-4.5 w-4.5 rounded-full bg-gray-200 animate-pulse shrink-0 mt-1" />
      <div className="flex flex-col gap-2">
        <div className="h-3.5 w-24 rounded bg-gray-200 animate-pulse" />
        <div
          className={`h-4 ${valueWidth} rounded bg-gray-200 animate-pulse`}
        />
      </div>
    </div>
  );
}

function SkeletonPreferenceLink() {
  return (
    <div className="flex w-full items-center justify-between py-3">
      <span className="flex items-center gap-3">
        <div className="h-4.5 w-4.5 rounded-full bg-gray-200 animate-pulse shrink-0" />
        <div className="h-4 w-28 rounded bg-gray-200 animate-pulse" />
      </span>
      <div className="h-4 w-4 rounded bg-gray-200 animate-pulse" />
    </div>
  );
}
