'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { TbTrash } from 'react-icons/tb'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { ProductsInterface } from './FilterProductsModal'

interface DeleteProductModalProps {
    productDelete: ProductsInterface | null,
    setProductDelete: Dispatch<SetStateAction<ProductsInterface | null>>,
    fetchProducts: () => Promise<void>
}

export default function DeleteProductModal({
    productDelete,
    setProductDelete,
    fetchProducts
}: DeleteProductModalProps) {
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)

    async function deleteProduct(product: ProductsInterface) {
        if (deleteLoading)
            return
        try {
            setDeleteLoading(true)
            const params = new URLSearchParams()
            params.append('id', product.pr_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/delete-product?${params.toString()}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            await fetchProducts()
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setDeleteLoading(false)
        }
    }

    if (!productDelete) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => setProductDelete(null)}>
            <div
                className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                    <button
                        onClick={() => setProductDelete(null)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-6">
                    <p className="text-sm text-gray-600">
                        Are you sure you want to delete this product? This action cannot be undone.
                    </p>
                </div>
                <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={() => setProductDelete(null)}
                        className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={async () => {
                            await deleteProduct(productDelete)
                            setProductDelete(null)
                        }}
                        disabled={deleteLoading}
                        className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                    >
                        {!deleteLoading ? <TbTrash className="w-4 h-4" /> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                        Delete
                    </button>
                </div>
            </div>
        </div>
    )
}
