'use client'

import DashTile from "@/components/DashTitle"
import SearchBar from '../SearchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaCheck } from "react-icons/fa"
import { TbTrash } from "react-icons/tb"
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import { ProductPageSkeleton } from "@/components/skeletons"
import { useRouter } from 'next/navigation'
import FilterProductsModal, { ProductsInterface } from "./components/FilterProductsModal"
import AddProductModal from "./components/AddProductModal"
import ProductDetailsModal from "./components/ProductDetailsModal"
import DeleteProductModal from "./components/DeleteProductModal"

export default function ProductsDashboard() {

    const router = useRouter()

    const [products, setProducts] = useState<ProductsInterface[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(true)

    const [productDelete, setProductDelete] = useState<ProductsInterface | null>(null)
    const [productOpen, setProductOpen] = useState<ProductsInterface | null>(null)
    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [addProductOpen, setAddProductOpen] = useState<boolean>(false)

    const [search, setSearch] = useState<string>('')
    const [debouncedSearch, setDebouncedSearch] = useState<string>('')
    const [verify, setVerify] = useState<string>('None')
    const [isReimbursable, setIsReimbursable] = useState<string>('None')
    const [ppmStartPrice, setPpmStartPrice] = useState<string>('')
    const [ppmEndPrice, setPpmEndPrice] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)

    useEffect(() => {
        async function verifyToken() {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                const data = await response.json()
                if (!response.ok) {
                    set_toast(data.message ?? "Something went wrong", 0)
                    router.push('/login-admin')
                    return false
                }
                await fetchProducts()
                return true
            } catch {
                set_toast('Something went wrong', 0)
                router.push('/login-admin')
            }
        }
        verifyToken()
    }, [debouncedSearch, page])

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => { clearTimeout(timer) }
    }, [search])

    async function NextPreviousClick(flag: number) {
        if (flag === 1) setPage(page + 1)
        else if(flag === 0) setPage(page - 1)
    }

    async function fetchProducts() {
        try {
            setTableLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            if (search?.trim())
                params.append('search', search.trim())
            if (verify !== 'None')
                params.append('verify', verify)
            if (isReimbursable !== 'None')
                params.append('isReimbursable', isReimbursable)
            if (ppmStartPrice && ppmEndPrice && Number(ppmStartPrice) > Number(ppmEndPrice)) {
                set_toast("Ppm end price can\'t be less ppm start price", 0)
                return
            }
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
        }
    }

    if (pageLoading)
        return <ProductPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <FilterProductsModal
                filterOpen={filterOpen}
                setFilterOpen={setFilterOpen}
                verify={verify}
                setVerify={setVerify}
                isReimbursable={isReimbursable}
                setIsReimbursable={setIsReimbursable}
                ppmStartPrice={ppmStartPrice}
                setPpmStartPrice={setPpmStartPrice}
                ppmEndPrice={ppmEndPrice}
                setPpmEndPrice={setPpmEndPrice}
                page={page}
                setPage={setPage}
                fetchProducts={fetchProducts}
            />
            <AddProductModal
                addProductOpen={addProductOpen}
                setAddProductOpen={setAddProductOpen}
                fetchProducts={fetchProducts}
            />
            <ProductDetailsModal
                productOpen={productOpen}
                setProductOpen={setProductOpen}
                fetchProducts={fetchProducts}
            />
            <DeleteProductModal
                productDelete={productDelete}
                setProductDelete={setProductDelete}
                fetchProducts={fetchProducts}
            />
            <DashTile title="Products" desc="display informations about the Products, accept, reject or remove" />
            <div className="flex flex-wrap items-center justify-center md:justify-between gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="flex items-center gap-4">
                    <div className="w-full max-w-100 sm:max-w-125 lg:w-125">
                        <SearchBar value={search} onChange={ (e) => { setSearch(e.target.value); setPage(1) } } placeholder="Search products..." />
                    </div>
                    <button
                        onClick={ () => setFilterOpen(true) }
                        className="flex items-center justify-center p-3.5 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-(--primary) hover:border-(--primary) transition-colors cursor-pointer">
                        <IoFilterSharp size={20} />
                    </button>
                </div>
                <button
                    onClick={() => setAddProductOpen(true)}
                    className="bg-(--tertiary) hover:opacity-80 cursor-pointer p-3 text-white rounded-xl font-bold">
                    + Add Product
                </button>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="relative overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-left border-collapse">
                        <thead className="border-b border-gray-200 bg-gray-100">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>manufacturer</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right ${poppins.className}`}>ppm price</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>is reimbursable</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>verify</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}></th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-100 ${tableLoading ? 'blur' : ''}`}>
                            {products.length > 0 ? products.map((product => (
                                <tr key={ product.pr_id } className="hover:bg-green-50 cursor-pointer" onClick={() => setProductOpen(product)}>
                                    <td className="px-6 py-4 text-wrap  text-gray-900 font-bold"> { product.name } </td>
                                    <td className="px-6 py-4 text-wrap  text-gray-900"> { product.manufacturer } </td>
                                    <td className="px-6 py-4 text-wrap break-all  text-right font-medium text-gray-900"><span className="font-bold">{ product.ppm_price }</span> MAD </td>
                                    <td className="px-6 py-4 text-wrap  text-gray-900">
                                        {
                                            product.is_reimbursable ? 
                                                <div className="flex items-center gap-1 text-(--primary)">
                                                    <FaCheck className="shrink-0"/>
                                                    <p>Reimbursable</p>
                                                </div>
                                            :
                                                'Not reimbursable'
                                        }
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-1 text-wrap  font-medium ${
                                            product.verified ? 'text-(--primary) px-3 rounded-2xl' :
                                            'text-orange-600 px-3 rounded-2xl'
                                        }`}>
                                            {
                                                product.verified ?
                                                    <>
                                                        <div className="bg-(--primary) w-2 h-2 rounded-4xl"></div>
                                                        <p className="">Verified</p>
                                                    </>
                                                :
                                                    <>
                                                        <div className="bg-orange-600 w-2 h-2 rounded-4xl"></div>
                                                        <p className="">Pending</p>
                                                    </>
                                            }
                                        </div>
                                    </td>
                                    <td className="text-center">
                                        <button
                                            onClick={ (e) => { e.stopPropagation(); setProductDelete(product) } }
                                            className="cursor-pointer text-gray-500 p-2 rounded-lg hover:bg-red-50 hover:text-red-700" >
                                            <TbTrash className="w-5 h-5"/>
                                        </button>
                                    </td>
                                </tr>
                            ))) : <tr><td colSpan={6} className="h-30 text-gray-600 text-center">{ !search && verify === 'None' && isReimbursable === 'None' && !ppmStartPrice && !ppmEndPrice ? 'couldn\'t fetch for products' : 'no products found' }</td></tr>}
                        </tbody>
                    </table>
                    {tableLoading && (
                        <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                            <FaCircleNotch className="animate-spin text-black" size={24} />
                        </div>
                    )}
                </div>
                <div className="px-6 py-2 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-500 text-center sm:text-left">Showing {page} of {!totalPages ? '1' : totalPages} pages</p>
                    <div className="flex gap-2">
                        <button 
                            disabled={ page <= 1 }
                            className="px-5 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(0) }}
                        > Previous </button>
                        
                        <button 
                            disabled={ page >= totalPages }
                            className="px-5 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(1) }}
                        > Next </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
