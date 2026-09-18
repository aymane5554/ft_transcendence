export function TablePageSkeleton() {
    return (
        <div className="flex flex-1 flex-col gap-6 w-full h-screen pb-8 bg-[#F8F9FA] animate-pulse">
            <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-12">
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
                        <thead className="border-b border-gray-200">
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
