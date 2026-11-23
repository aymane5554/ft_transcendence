'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import DatePicker from 'react-datepicker'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { socket } from '@/tools/socket'

export interface GraphStatsInterface {
    listedProductsStats: { label: string, total: number }
}

interface ListedProductsStats {
    listedProductsStats: GraphStatsInterface[]
}

interface FilterProductsGraphModalProps {
    productsFilterOpen: boolean,
    setProductsFilterOpen: Dispatch<SetStateAction<boolean>>,
    setProductsStats: Dispatch<SetStateAction<GraphStatsInterface[]>>,
    productsStartDate: string,
    setProductsStartDate: Dispatch<SetStateAction<string>>,
    productsEndDate: string,
    setProductsEndDate: Dispatch<SetStateAction<string>>,
    productsVerified: boolean,
    setProductsVerified: Dispatch<SetStateAction<boolean>>,
    productsInStock: boolean,
    setProductsInStock: Dispatch<SetStateAction<boolean>>
}

export default function ProductsFilterGraphModal({
    productsFilterOpen,
    setProductsFilterOpen,
    setProductsStats,
    productsStartDate,
    setProductsStartDate,
    productsEndDate,
    setProductsEndDate,
    productsVerified,
    setProductsVerified,
    productsInStock,
    setProductsInStock
}: FilterProductsGraphModalProps) {
    const [filtersLoading, setFiltersLoading] = useState<boolean>(false)

    function validateDate(date: string, label: string) {
        const newDate = new Date(date)
        if (Number.isNaN(newDate.getTime())) {
            set_toast(`${label} is not a valid date`, 0)
            return false
        }
        return true
    }

    function getPeriodStockStats(
        getPeriodStockStartDate: string,
        getPeriodStockEndDate: string,
        getPeriodStockVerified: boolean,
        getPeriodStockInStock: boolean
    ) {
        try {
            setFiltersLoading(true)
            if (getPeriodStockStartDate && getPeriodStockEndDate) {
                if (new Date(getPeriodStockStartDate) > new Date(getPeriodStockEndDate)) {
                    set_toast("The end date can't be before the start date", 0)
                    return
                }
            }
            if (getPeriodStockStartDate && !validateDate(getPeriodStockStartDate, 'Start date'))
                return
            if (getPeriodStockEndDate && !validateDate(getPeriodStockEndDate, 'End date'))
                return
            socket.emit('period-stock-analytics', {
                inStock: getPeriodStockInStock,
                verified: getPeriodStockVerified,
                ...(getPeriodStockStartDate ? { startDate: new Date(getPeriodStockStartDate).toISOString() } : {}),
                ...(getPeriodStockEndDate ? { endDate: new Date(getPeriodStockEndDate).toISOString() } : {})
            }, (data: ListedProductsStats) => {
                setProductsStats(data.listedProductsStats)
                setProductsFilterOpen(false)
            })
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setFiltersLoading(false)
        }
    }

    if (!productsFilterOpen)
        return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => { setProductsFilterOpen(false) }}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Listed Products</h2>
                    <button
                        onClick={() => setProductsFilterOpen(false)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto md:overflow-visible">
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>In Stock</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                            <button
                                onClick={() => setProductsInStock(true)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    productsInStock ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => setProductsInStock(false)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    !productsInStock ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                No
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Verified</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                            <button
                                onClick={() => setProductsVerified(true)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    productsVerified ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => setProductsVerified(false)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    !productsVerified ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                No
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Added After</label>
                        <DatePicker
                            selected={productsStartDate ? new Date(productsStartDate) : null}
                            onChange={(date: Date | null) => { setProductsStartDate(date ? date.toString() : "") }}
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                            wrapperClassName="w-full"
                            placeholderText="Select start date..."
                            dateFormat="yyyy-MM-dd"
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Added Before</label>
                        <DatePicker
                            selected={productsEndDate ? new Date(productsEndDate) : null}
                            onChange={(date: Date | null) => { setProductsEndDate(date ? date.toString() : "") }}
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                            wrapperClassName="w-full"
                            placeholderText="Select end date..."
                            dateFormat="yyyy-MM-dd"
                        />
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                    <button
                        onClick={() => {
                            setProductsStartDate("")
                            setProductsEndDate("")
                            setProductsVerified(true)
                            setProductsInStock(true)
                        }}
                        className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                    >
                        Reset filters
                    </button>
                    <button
                        onClick={() => getPeriodStockStats(productsStartDate, productsEndDate, productsVerified, productsInStock)}
                        className="flex items-center justify-center gap-1 px-5 py-2 text-l text-white font-bold bg-green-700 hover:opacity-80 rounded-lg transition-colors cursor-pointer"
                    >
                        Apply filters
                        {filtersLoading ? <FaCircleNotch className="w-5 h-5 animate-spin" /> : <></>}
                    </button>
                </div>
            </div>
        </div>
    )
}
