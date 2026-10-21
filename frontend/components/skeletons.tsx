export function UsresPharmaciesPageSkeleton() {
    return (
        <div className="flex flex-1 flex-col gap-6 w-full h-screen pb-8 bg-[#F8F9FA]">
            <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-7">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                    <div className="flex-1 w-full xl:min-w-max flex flex-col items-center">
                        <div className="h-8 sm:h-10 md:h-12 2xl:h-14 bg-gray-200 rounded-lg w-48 sm:w-72 md:w-96"></div>
                        <div className="h-4 sm:h-5 bg-gray-200 rounded-lg w-64 sm:w-96 mt-3 sm:mt-5 xl:ml-2"></div>
                    </div>
                </div>
            </div>
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-100 sm:max-w-125 h-12 bg-gray-200 rounded-xl"></div>
                <div className="h-12 w-12 rounded-xl bg-gray-200"></div>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-center border-collapse">
                        <thead className="border-b border-gray-200 bg-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {Array.from({ length: 8 }).map((value, index) => (
                                <tr key={`initial-skeleton-${index}`}>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-30 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-50 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-25 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-30 mx-auto"></div></td>
                                    <td className="px-6 py-4 flex justify-center"><div className="h-5 w-5 bg-gray-200 rounded"></div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                    <div className="flex gap-2">
                        <div className="h-8 w-20 bg-gray-200 rounded-lg"></div>
                        <div className="h-8 w-20 bg-gray-200 rounded-lg"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function ProductPageSkeleton() {
    return (
        <div className="flex flex-1 flex-col gap-6 w-full h-screen pb-8 bg-[#F8F9FA]">
            <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-7">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                    <div className="flex-1 w-full xl:min-w-max flex flex-col items-center">
                        <div className="h-8 sm:h-10 md:h-12 2xl:h-14 bg-gray-200 rounded-lg w-48 sm:w-72 md:w-96"></div>
                        <div className="h-4 sm:h-5 bg-gray-200 rounded-lg w-64 sm:w-96 mt-3 sm:mt-5 xl:ml-2"></div>
                    </div>
                </div>
            </div>
            <div className="flex flex-row items-center justify-center md:justify-between gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="flex items center gap-4">
                    <div className="w-full max-w-100 sm:max-w-125 lg:w-125 h-12 bg-gray-200 rounded-xl"></div>
                    <div className="h-12 w-12 rounded-xl bg-gray-200"></div>
                </div>
                <div className="h-12 w-30 rounded-xl bg-gray-200"></div>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-center border-collapse">
                        <thead className="border-b border-gray-200 bg-gray-100">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {Array.from({ length: 8 }).map((value, index) => (
                                <tr key={`initial-skeleton-${index}`}>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-30 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-50 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-25 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20 mx-auto"></div></td>
                                    <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-30 mx-auto"></div></td>
                                    <td className="px-6 py-4 flex justify-center"><div className="h-5 w-5 bg-gray-200 rounded"></div></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
                    <div className="h-4 bg-gray-200 rounded w-40"></div>
                    <div className="flex gap-2">
                        <div className="h-8 w-20 bg-gray-200 rounded-lg"></div>
                        <div className="h-8 w-20 bg-gray-200 rounded-lg"></div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function AnalyticsSkeleton() {
    return (
        <div className="w-full min-h-screen bg-[#F8F9FA] pb-8 animate-pulse">
            <div className="px-5 py-6 flex flex-col items-center">
                    <div className="h-8 sm:h-10 md:h-12 2xl:h-14 bg-gray-200 rounded-lg w-48 sm:w-72 md:w-96"></div>
                    <div className="h-4 sm:h-5 bg-gray-200 rounded-lg w-64 sm:w-96 mt-3 sm:mt-5 xl:ml-2"></div>
            </div>

            <div className="flex items-center justify-end mx-5 my-5">
                <div className="h-9 w-28 bg-gray-200 rounded-xl"></div>
            </div>

            <div className="mx-5 grid grid-cols-1 lg:grid-cols-4 gap-5">
                <div className="border-2 shadow-sm border-gray-200 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <div className="h-4 w-32 bg-gray-200 rounded"></div>
                        <div className="w-8 h-8 rounded-lg bg-gray-200 shrink-0"></div>
                    </div>
                    <div className="flex items-end mt-auto pt-5 gap-2">
                        <div className="h-10 w-20 bg-gray-200 rounded"></div>
                        <div className="h-4 w-16 bg-gray-200 rounded mb-1"></div>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-200 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <div className="h-4 w-32 bg-gray-200 rounded"></div>
                        <div className="w-8 h-8 rounded-lg bg-gray-200 shrink-0"></div>
                    </div>
                    <div className="flex items-end mt-auto pt-5 gap-2">
                        <div className="h-10 w-20 bg-gray-200 rounded"></div>
                        <div className="h-4 w-16 bg-gray-200 rounded mb-1"></div>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-200 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <div className="h-4 w-32 bg-gray-200 rounded"></div>
                        <div className="w-8 h-8 rounded-lg bg-gray-200 shrink-0"></div>
                    </div>
                    <div className="flex items-end mt-auto pt-5 gap-2">
                        <div className="h-10 w-20 bg-gray-200 rounded"></div>
                        <div className="h-4 w-16 bg-gray-200 rounded mb-1"></div>
                    </div>
                </div>
                <div className="border-2 shadow-sm border-gray-200 w-full rounded-2xl py-3 px-5 flex flex-col bg-white">
                    <div className="flex items-center justify-between gap-2">
                        <div className="h-4 w-32 bg-gray-200 rounded"></div>
                        <div className="w-8 h-8 rounded-lg bg-gray-200 shrink-0"></div>
                    </div>
                    <div className="flex items-end mt-auto pt-5 gap-2">
                        <div className="h-10 w-20 bg-gray-200 rounded"></div>
                        <div className="h-4 w-16 bg-gray-200 rounded mb-1"></div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-5 mx-5">
                <div className="flex flex-col shadow-sm border-2 border-gray-200 rounded-2xl p-5 lg:col-span-2 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 w-full mb-5">
                        <div className="h-6 w-48 bg-gray-200 rounded"></div>
                        <div className="flex gap-2">
                            <div className="h-7 w-36 bg-gray-200 rounded-lg"></div>
                            <div className="h-7 w-36 bg-gray-200 rounded-lg"></div>
                        </div>
                    </div>
                    <div className="h-64 w-full bg-gray-100 rounded-xl mt-auto"></div>
                </div>

                <div className="flex flex-col items-center shadow-sm border-2 border-gray-200 rounded-2xl p-5 bg-white">
                    <div className="h-6 w-32 bg-gray-200 rounded self-start mb-5"></div>
                    <div className="w-44 h-44 rounded-full bg-gray-200 my-4"></div>
                    <div className="w-full space-y-3 mt-auto">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-gray-200"></div>
                                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                                </div>
                                <div className="h-5 w-8 bg-gray-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5 mx-5">
                {[...Array(2)].map((_, i) => (
                    <div
                        key={i}
                        className="flex flex-col shadow-sm border-2 border-gray-200 rounded-2xl p-5 bg-white"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 w-full mb-5">
                            <div className="h-6 w-56 bg-gray-200 rounded"></div>
                            {i === 1 && <div className="h-8 w-48 bg-gray-200 rounded-xl"></div>}
                        </div>
                        <div className="h-64 w-full bg-gray-100 rounded-xl mt-auto"></div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function AdminsPageSkeleton() {
    return (
        <div className="flex flex-1 flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA]">
            <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-7">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                    <div className="flex-1 w-full xl:min-w-max flex flex-col items-center">
                        <div className="h-8 sm:h-10 md:h-12 2xl:h-14 bg-gray-200 rounded-lg w-48 sm:w-72 md:w-120"></div>
                        <div className="h-4 sm:h-5 bg-gray-200 rounded-lg w-64 sm:w-96 mt-3 sm:mt-5 xl:ml-2"></div>
                    </div>
                </div>
            </div>

            <div className="w-full grid grid-cols-1 xl:grid-cols-5 gap-6 px-20">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-160 max-h-175 overflow-hidden xl:col-span-3">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="h-6 bg-gray-200 rounded w-24"></div>
                    </div>
                    <div className="flex-1 overflow-x-auto">
                        <table className="w-full">
                            <tbody>
                                {Array.from({ length: 6 }).map((value, index) => (
                                    <tr key={`admin-skeleton-${index}`}>
                                        <td className="px-6 py-3"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                                        <td className="px-6 py-3"><div className="h-4 bg-gray-200 rounded w-44"></div></td>
                                        <td className="px-6 py-3"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                                        <td className="px-6 py-3"><div className="h-4 bg-gray-200 rounded w-16 mx-auto"></div></td>
                                        <td className="px-2"><div className="h-5 w-5 bg-gray-200 rounded mx-auto"></div></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="py-2 flex justify-center">
                        <div className="h-8 w-8 bg-gray-200 rounded"></div>
                    </div>
                </div>

                <div className="flex flex-col gap-6 xl:col-span-2">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="h-6 bg-gray-200 rounded w-32"></div>
                        </div>
                        <div className="p-6 flex flex-col gap-4">
                            <div className="h-4 bg-gray-200 rounded w-28"></div>
                            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-28"></div>
                            <div className="h-12 bg-gray-200 rounded-lg w-full"></div>
                            <div className="h-10 bg-gray-200 rounded-lg w-full ml-auto"></div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}