export default function DashboardSkeleton() {
    return (
        <div className="animate-pulse w-full">
            <div className="w-full flex flex-col lg:flex-row items-stretch justify-between px-6 2xl:px-16 min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16">
                <div className="bg-white border border-gray-200 flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm h-[160px]">
                    <div className="flex items-center justify-between mb-4">
                        <div className="h-6 w-24 bg-gray-200 rounded-md"></div>
                        <div className="h-9 w-9 bg-gray-200 rounded-full"></div>
                    </div>
                    <div>
                        <div className="h-10 w-16 bg-gray-200 rounded-md mb-2"></div>
                        <div className="h-4 w-32 bg-gray-200 rounded-md"></div>
                    </div>
                </div>

                <div className="bg-white lg:hidden border border-gray-200 flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm h-[160px]">
                    <div className="flex items-center justify-between mb-4">
                        <div className="h-6 w-28 bg-gray-200 rounded-md"></div>
                        <div className="h-9 w-9 bg-gray-200 rounded-full"></div>
                    </div>
                    <div className="flex gap-8">
                        <div>
                            <div className="h-10 w-12 bg-gray-200 rounded-md mb-2"></div>
                            <div className="h-4 w-16 bg-gray-200 rounded-md"></div>
                        </div>
                        <div>
                            <div className="h-10 w-12 bg-gray-200 rounded-md mb-2"></div>
                            <div className="h-4 w-20 bg-gray-200 rounded-md"></div>
                        </div>
                    </div>
                </div>

                <div className="bg-second/10 border border-gray-200 flex-1 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm h-[160px]">
                    <div className="flex items-center justify-between mb-4">
                        <div className="h-6 w-24 bg-gray-200 rounded-md"></div>
                        <div className="h-9 w-9 bg-gray-200 rounded-full"></div>
                    </div>
                    <div>
                        <div className="h-6 w-24 bg-gray-200 rounded-full mb-3"></div>
                        <div className="h-8 w-12 bg-gray-200 rounded-md mb-2"></div>
                        <div className="h-4 w-28 bg-gray-200 rounded-md"></div>
                    </div>
                </div>
            </div>
            <div className="w-full hidden lg:flex flex-col lg:flex-row items-stretch justify-between px-6 2xl:px-16 min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16 mt-6 2xl:mt-8">
                <div className="bg-white border border-gray-200 w-full rounded-3xl p-6 2xl:p-8 flex flex-col shadow-sm h-[280px]">
                    <div className="flex items-center justify-between mb-6">
                        <div className="h-7 w-48 bg-gray-200 rounded-md"></div>
                        <div className="h-5 w-16 bg-gray-200 rounded-md"></div>
                    </div>
                    <div className="flex-1 relative w-full h-full min-h-[150px] bg-gray-100 rounded-2xl border border-gray-200">
                        <div className="absolute bottom-4 right-4 bg-gray-200 h-16 w-48 rounded-xl"></div>
                    </div>
                </div>
            </div>

            <div className="w-full flex flex-col lg:flex-row items-stretch justify-between px-6 2xl:px-16 min-[3840px]:px-32 gap-6 2xl:gap-8 min-[3840px]:gap-16 mt-6 2xl:mt-8">
                <div className="bg-white border border-gray-200 w-full lg:w-2/3 rounded-3xl p-6 2xl:p-8 flex flex-col shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="h-7 w-36 bg-gray-200 rounded-md"></div>
                        <div className="h-6 w-16 bg-gray-200 rounded-full"></div>
                    </div>
                    <div className="flex flex-col gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-3 border-b border-gray-100 last:border-0">
                                <div className="w-11 h-11 rounded-full bg-gray-200 shrink-0"></div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="h-4 w-1/3 bg-gray-200 rounded-md"></div>
                                        <div className="h-3 w-12 bg-gray-200 rounded-md"></div>
                                    </div>
                                    <div className="h-3 w-2/3 bg-gray-200 rounded-md"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 w-full h-10 bg-gray-200 rounded-xl"></div>
                </div>

                <div className="bg-white border border-gray-200 w-full lg:w-1/3 rounded-3xl p-6 2xl:p-8 flex flex-col justify-between shadow-sm min-h-[200px]">
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-6 w-6 bg-gray-200 rounded-full"></div>
                            <div className="h-6 w-32 bg-gray-200 rounded-md"></div>
                        </div>
                        <div className="mb-2">
                            <div className="flex justify-between mb-3">
                                <div className="h-3 w-20 bg-gray-200 rounded-md"></div>
                                <div className="h-4 w-10 bg-gray-200 rounded-md"></div>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2">
                                <div className="bg-gray-200 h-2 rounded-full w-1/2"></div>
                            </div>
                        </div>
                    </div>
                    <div className="h-3 w-48 bg-gray-200 rounded-md mt-4"></div>
                </div>
            </div>
        </div>
    );
}