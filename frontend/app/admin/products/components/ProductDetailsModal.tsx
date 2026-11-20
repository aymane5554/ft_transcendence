'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch, FaCheck } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { ProductsInterface } from './FilterProductsModal'

interface ProductDetailsModalProps {
    productOpen: ProductsInterface | null,
    setProductOpen: Dispatch<SetStateAction<ProductsInterface | null>>,
    fetchProducts: () => Promise<void>
}

export default function ProductDetailsModal({
    productOpen,
    setProductOpen,
    fetchProducts
}: ProductDetailsModalProps) {
    const [acceptLoading, setAcceptLoading] = useState<boolean>(false)

    async function verifyRejectProduct(product: ProductsInterface, flag: number) {
        if (acceptLoading)
            return
        try {
            setAcceptLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-reject-product`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ verify: flag ? true : false, pr_id: product.pr_id })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchProducts()
            setProductOpen(null)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setAcceptLoading(false)
        }
    }

    if (!productOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => setProductOpen(null)}
        >
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                    <h2 className={`text-lg font-bold text-gray-800 truncate pr-4 ${poppins.className}`}>
                        {productOpen.name}
                    </h2>
                    <button
                        onClick={() => setProductOpen(null)}
                        className="text-gray-400 text-2xl leading-none hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="overflow-y-auto">
                    <div className="p-6 flex items-center gap-6 sm:gap-10">
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">PPM Price</p>
                            <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                {productOpen.ppm_price}
                            </span>
                            <span className="text-gray-500 text-sm">MAD</span>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Base Remboursement</p>
                            <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                {productOpen.base_remboursement != null ? productOpen.base_remboursement : '—'}
                            </span>
                            <span className="text-gray-500 text-sm">MAD</span>
                        </div>
                    </div>
                    <div className="h-px mx-6 bg-gray-200" />
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6">
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Form</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.form || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Dosage</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.dosage || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Manufacturer</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.manufacturer || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Category</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.category || '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">AMM Number</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.amm_number ?? '—'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Tableau</p>
                            <p className="text-sm font-semibold text-gray-900 text-wrap break-all">
                                {productOpen.tableau ? `Tableau ${productOpen.tableau}` : '—'}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-4 shrink-0">
                    {productOpen.is_reimbursable ? (
                        <div className="flex items-center gap-2 px-2 py-2 text-(--primary) font-bold text-sm sm:text-base">
                            <p>Reimbursable</p>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 px-2 py-2 text-gray-500 font-bold text-sm sm:text-base">
                            <p>Not reimbursable</p>
                        </div>
                    )}

                    {productOpen.verified ? (
                        <div className="flex items-center gap-2 px-2 py-2 text-(--tertiary) font-bold text-sm sm:text-base">
                            <FaCheck className="w-4 h-4 shrink-0" />
                            <p>Verified</p>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => verifyRejectProduct(productOpen, 0)}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-red-700 font-bold bg-white hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                            >
                                Reject
                                <FaX className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => verifyRejectProduct(productOpen, 1)}
                                disabled={acceptLoading}
                                className="flex items-center gap-2 px-4 py-2 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Verify
                                {!acceptLoading ? (
                                    <FaCheck className="w-4 h-4" />
                                ) : (
                                    <FaCircleNotch className="animate-spin text-white w-4 h-4" />
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
