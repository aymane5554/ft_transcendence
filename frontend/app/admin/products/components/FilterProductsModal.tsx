'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import DropDown from '@/components/Dropdown'

export interface ProductsInterface {
    pr_id: string,
    name: string,
    form: string | null,
    dosage: string | null,
    manufacturer: string | null,
    amm_number: number | null,
    ppm_price: number,
    tableau: string | null,
    is_reimbursable: boolean,
    base_remboursement: number | null,
    verified: boolean,
    category: string | null
}

interface FilterProductsModalProps {
    filterOpen: boolean,
    setFilterOpen: Dispatch<SetStateAction<boolean>>,
    verify: string,
    setVerify: Dispatch<SetStateAction<string>>,
    isReimbursable: string,
    setIsReimbursable: Dispatch<SetStateAction<string>>,
    ppmStartPrice: string,
    setPpmStartPrice: Dispatch<SetStateAction<string>>,
    ppmEndPrice: string,
    setPpmEndPrice: Dispatch<SetStateAction<string>>,
    page: number,
    setPage: Dispatch<SetStateAction<number>>,
    search: string,
    setProducts: Dispatch<SetStateAction<ProductsInterface[]>>,
    setTotalPages: Dispatch<SetStateAction<number>>,
    setTableLoading: Dispatch<SetStateAction<boolean>>,
    setPageLoading: Dispatch<SetStateAction<boolean>>
}

export default function FilterProductsModal({
    filterOpen,
    setFilterOpen,
    verify,
    setVerify,
    isReimbursable,
    setIsReimbursable,
    ppmStartPrice,
    setPpmStartPrice,
    ppmEndPrice,
    setPpmEndPrice,
    page,
    setPage,
    search,
    setProducts,
    setTotalPages,
    setTableLoading,
    setPageLoading
}: FilterProductsModalProps) {
    const [filtersLoading, setFiltersLoading] = useState<boolean>(false)

    async function applyFilters() {
        try {
            setTableLoading(true)
            setFiltersLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            if (search?.trim())
                params.append('search', search.trim())
            if (verify !== 'None')
                params.append('verify', verify)
            if (isReimbursable !== 'None')
                params.append('isReimbursable', isReimbursable)
            if (ppmStartPrice)
                params.append('ppmStartPrice', ppmStartPrice)
            if (ppmEndPrice)
                params.append('ppmEndPrice', ppmEndPrice)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/products?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setProducts(data.products)
            setTotalPages(data.metadata.totalPages)
            if (data.metadata.totalPages && page > data.metadata.totalPages)
                setPage(data.metadata.totalPages)
            setFilterOpen(false)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setTableLoading(false)
            setPageLoading(false)
            setFiltersLoading(false)
        }
    }

    if (!filterOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => { setFilterOpen(false) }}
        >
            <div
                className="bg-white rounded-xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Products</h2>
                    <button
                        onClick={() => setFilterOpen(false)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto md:overflow-visible">
                    <div>
                        <p className={`text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Verified</p>
                        <DropDown option={['None', 'Yes', 'No']} selected={verify} setSelected={setVerify} />
                    </div>
                    <div>
                        <p className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Is Reimbursable</p>
                        <DropDown option={['None', 'Yes', 'No']} selected={isReimbursable} setSelected={setIsReimbursable} />
                    </div>
                    <div>
                        <p className={`text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Min Price (MAD)</p>
                        <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={ppmStartPrice}
                            onChange={(e) => setPpmStartPrice(e.target.value)}
                            placeholder="0.00"
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm text-black bg-white outline-none focus:border-green-800 focus:ring-green-600"
                        />
                    </div>
                    <div>
                        <p className={`text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Max Price (MAD)</p>
                        <input
                            type="number"
                            min="0"
                            step="0.5"
                            value={ppmEndPrice}
                            onChange={(e) => setPpmEndPrice(e.target.value)}
                            placeholder="0.00"
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm text-black bg-white outline-none focus:border-green-800 focus:ring-green-600"
                        />
                    </div>
                </div>
                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                    <button
                        onClick={() => {
                            setVerify("None")
                            setIsReimbursable("None")
                            setPpmStartPrice("")
                            setPpmEndPrice("")
                        }}
                        className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                    >
                        Reset filters
                    </button>
                    <button
                        onClick={applyFilters}
                        className="flex items-center justify-center gap-1 px-5 py-2 text-l text-white font-bold bg-(--tertiary) hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                    >
                        Apply filters
                        {filtersLoading ? <FaCircleNotch className="w-5 h-5 animate-spin" /> : <></>}
                    </button>
                </div>
            </div>
        </div>
    )
}
