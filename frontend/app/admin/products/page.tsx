'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb";
import '@/app/globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { set_toast } from "@/utils/toast"
import "react-datepicker/dist/react-datepicker.css"
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { ProductPageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown";
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation'
import { MdOutlineAddPhotoAlternate } from "react-icons/md";
import { MdOutlineAdd } from "react-icons/md";

interface Products {
    pr_id: string
    name: string,
    form: string | null,
    dosage: string | null,
    manufacturer: string | null,
    amm_number: number | null,
    ppm_price: number,
    tableau: string | null,
    is_reimbursable: boolean,
    code_tarif_reference: string | null,
    base_remboursement: number | null,
    verified: boolean
    category: string | null
}

export default function ProductsDashboard() {

    const router = useRouter()

    const [products, setProducts] = useState<Products[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(true)
    const [acceptLoading, setAcceptLoading] = useState<boolean>(false)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [addProductLoading, setAddProductLoading] = useState<boolean>(false)

    const [productDelete, setProductDelete] = useState<Products | null>(null)
    const [productOpen, setProductOpen] = useState<Products | null>(null)
    const [pictureOpen, setPictureOpen] = useState<boolean>(false)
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

    const [name, setName] = useState("")
    const [form, setForm] = useState("")
    const [dosage, setDosage] = useState("")
    const [category, setCategory] = useState("")
    const [baseReimbursement, setBaseReimbursement] = useState("")
    const [manufacturer, setManufacturer] = useState("")
    const [ammNumber, setAmmNumber] = useState("")
    const [tableau, setTableau] = useState("")
    const [price, setPrice] = useState("")
    const [reimbursable, setReimbursable] = useState(false)

    const [pageVerified, setPageVerified] = useState<boolean>(false)

    useEffect(() => {
        async function verifyToken() {
            try {
                if (!pageVerified) {
                    const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                    const data = await response.json()
                    if (!response.ok) {
                        set_toast(data.message, 0)
                        router.push('/login-admin')
                        return false
                    }
                    setPageVerified(true)
                }
                fetchProducts()
                return true
            } catch {}
        }
        verifyToken()
    }, [debouncedSearch, page])

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => { clearTimeout(timer) }
    }, [search])

    function resetProductForm() {
        setName("")
        setForm("")
        setDosage("")
        setCategory("")
        setBaseReimbursement("")
        setManufacturer("")
        setAmmNumber("")
        setTableau("")
        setPrice("")
        setReimbursable(false)
    }

    async function NextPreviousClick(flag: number) {
        if (flag === 1) setPage(page + 1)
        else if(flag === 0) setPage(page - 1)
    }

    async function verifyRejectProduct(product: Products, flag: number) {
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
                set_toast(data.message, 0)
                return
            }
            set_toast(data.message, 1)
            await fetchProducts()
            setProductOpen(null)
        } catch(error) {
            console.log(error)
        } finally {
            setAcceptLoading(false)
        }
    }

    async function deleteProduct(product: Products) {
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
                set_toast(data.message, 0)
                return
            }
            await fetchProducts()
        } catch(error) {
            console.log(error)
        } finally {
            setDeleteLoading(false)
        }
    }

    async function addProduct() {
        try {
            setAddProductLoading(true)
            let body: any
            if (reimbursable)
                body = { name, form, dosage, category, manufacturer, amm_number: ammNumber, tableau, price, reimbursable, base_reimbursement: baseReimbursement }
            else
                body = { name, form, dosage, category, manufacturer, amm_number: ammNumber, tableau, price, reimbursable }
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/add-product`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(body)
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            resetProductForm()
            await fetchProducts()
        } catch {

        } finally {
            setAddProductLoading(false)
        }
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
            if (ppmStartPrice)
                params.append('ppmStartPrice', ppmStartPrice)
            if (ppmEndPrice)
                params.append('ppmEndPrice', ppmEndPrice)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/products?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            setProducts(data.products)
            setTotalPages(data.metadata.totalPages)
            if (data.metadata.totalPages && page > data.metadata.totalPages)
                setPage(data.metadata.totalPages)
        } catch(error) {
            console.log(error)
        } finally {
            setTableLoading(false)
            setPageLoading(false)
        }
    }

    if (pageLoading)
        return <ProductPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            {filterOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => {setFilterOpen(false)}}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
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
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto">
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
                                }}
                                className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                            >
                                Reset filters
                            </button>
                            <button
                                onClick={async () => {
                                    setFilterOpen(false)
                                    await fetchProducts()
                                }}
                                className="px-5 py-2 text-l text-white font-bold bg-(--tertiary) hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                            >
                                Apply filters
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
            {addProductOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => setAddProductOpen(false)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 shrink-0">
                            <h2 className={`text-lg font-bold text-gray-800 truncate pr-4 ${poppins.className}`}>
                                Add product
                            </h2>
                            <button
                                onClick={() => setAddProductOpen(false)}
                                className="text-gray-400 text-2xl leading-none hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 overflow-y-auto">
                            <div className="sm:col-span-2">
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Name*</p>
                                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dolipran"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Form*</p>
                                <input value={form} onChange={(e) => setForm(e.target.value)} placeholder="POUDRE POUR SOLUTION BUVABLE"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Dosage</p>
                                <input value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="300 MG"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Category*</p>
                                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="PARACETAMOL"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Base Reimbursement</p>
                                <input type="number" value={baseReimbursement} onChange={(e) => setBaseReimbursement(e.target.value)}
                                    disabled={!reimbursable} placeholder="12.85"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 disabled:bg-gray-50 disabled:text-gray-300" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Manufacturer*</p>
                                <input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} placeholder="Opella"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">AMM Number</p>
                                <input value={ammNumber} onChange={(e) => setAmmNumber(e.target.value)} placeholder="6118000040279"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Tableau</p>
                                <input value={tableau} onChange={(e) => setTableau(e.target.value)} placeholder="A"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-600 uppercase mb-2">Price (PPM)*</p>
                                <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="12.85"
                                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600" />
                            </div>

                            <p className="flex items-center gap-3 text-gray-900 cursor-pointer">
                                <input type="checkbox" checked={reimbursable} onChange={(e) => setReimbursable(e.target.checked)}
                                    className="w-5 h-5 cursor-pointer" />
                                Reimbursable
                            </p>
                        </div>

                        <div className="px-8 py-4 border-t border-gray-200 bg-gray-50 flex justify-end items-center gap-6">
                            <button
                                onClick={() => setAddProductOpen(false)}
                                className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={addProduct}
                                disabled={addProductLoading}
                                className="flex items-center justify-center gap-1 px-6 py-3 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-xl transition-colors cursor-pointer">
                                Add Product
                                {
                                    addProductLoading ? 
                                        <FaCircleNotch className="animate-spin text-white w-4 h-4" />
                                    :    
                                        <MdOutlineAdd className="w-4 w-4"/>
                                }
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
            {productOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => setProductOpen(null)}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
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
                        <div className="flex flex-col md:flex-row items-center md:items-start overflow-y-auto">
                            <div className="p-6 shrink-0">
                                <div className="flex items-center justify-center border-2 border-gray-200 rounded-2xl overflow-hidden w-50 h-50 bg-gray-100">
                                    <MdOutlineAddPhotoAlternate className="w-10 h-10 text-gray-400 shrink-0"/>
                                </div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide text-center mt-1">Product Photo</p>
                            </div>

                            <div className="flex flex-col flex-1">
                                <div className="p-6 flex items-center gap-6 sm:gap-10">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">PPM Price</p>
                                        <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                            {productOpen.ppm_price != null ? productOpen.ppm_price.toFixed(2) : '—'}
                                        </span>
                                        <span className="text-gray-500 text-sm">MAD</span>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Base Remboursement</p>
                                        <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                            {productOpen.base_remboursement != null ? productOpen.base_remboursement.toFixed(2) : '—'}
                                        </span>
                                        <span className="text-gray-500 text-sm">MAD</span>
                                    </div>
                                </div>
                                <div className="h-px mx-6 bg-gray-200" />
                                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-10">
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
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Tarif Reference Code</p>
                                        <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{productOpen.code_tarif_reference || '—'}</p>
                                    </div>
                                    <div className="sm:col-span-2">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Tableau</p>
                                        <p className="text-sm font-semibold text-gray-900 text-wrap break-all">
                                            {productOpen.tableau ? `Tableau ${productOpen.tableau}` : '—'}
                                        </p>
                                    </div>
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
                    </motion.div>
                </motion.div>
            )}
            {pictureOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => { setPictureOpen(false) }}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-4xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <div className="flex flex-1 justify-center">
                            <img
                                src="https://img.magnific.com/premium-vector/capsule_757131-5184.jpg?semt=ais_hybrid&w=740&q=80"
                                alt="Product"
                                className="w-full h-full object-cover rounded-lg cursor-pointer"
                            />
                        </div>
                    </motion.div>
                </motion.div>
            )}
            {productDelete && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => setProductDelete(null)}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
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
                                onClick={() => {
                                    deleteProduct(productDelete)
                                    setProductDelete(null)
                                }}
                                disabled={deleteLoading}
                                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                            >
                                {!deleteLoading ? <TbTrash className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                Delete
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
            <DashTile title="Products" desc="display informations about the Products, accept or reject or remove" />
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
