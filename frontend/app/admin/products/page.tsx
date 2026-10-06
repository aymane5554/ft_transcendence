'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb";
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import { HiOutlineCheckCircle, HiOutlineClock } from "react-icons/hi2";
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { UsresPharmaciesProductPageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown";
import { motion, AnimatePresence } from "framer-motion";
import { FiPackage, FiTag, FiHash, FiDollarSign, FiCheckCircle, FiXCircle, FiFileText } from "react-icons/fi"
import { MdOutlineFactory, MdOutlineCategory, MdOutlineMedication } from "react-icons/md"
import { IoMdPhotos } from "react-icons/io";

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
    verified: boolean,
    category: string | null
}

export default function ProductsDashboard() {

    const [products, setProducts] = useState<Products[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(true)
    const [acceptLoading, setAcceptLoading] = useState<boolean>(false)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)

    const [productDelete, setProductDelete] = useState<Products | null>(null)
    const [productOpen, setProductOpen] = useState<Products | null>(null)
    const [pictureOpen, setPictureOpen] = useState<boolean>(false)
    const [filterOpen, setFilterOpen] = useState<boolean>(false)

    const [search, setSearch] = useState<string>('')
    const [verify, setVerify] = useState<string>('None')
    const [isReimbursable, setIsReimbursable] = useState<string>('None')
    const [ppmStartPrice, setPpmStartPrice] = useState<string>('')
    const [ppmEndPrice, setPpmEndPrice] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)

    useEffect(() => {
        fetchProducts()
    }, [page, search])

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
                setToast(data.message, 0)
                return
            }
            setToast(data.message, 1)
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
                setToast(data.message, 0)
                return
            }
            await fetchProducts()
        } catch(error) {
            console.log(error)
        } finally {
            setDeleteLoading(false)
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
                setToast(data.message, 0)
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
        return <UsresPharmaciesProductPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <AnimatePresence>
                {filterOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                        onClick={() => {setFilterOpen(false)}}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col"
                            onClick={(e) => {e.stopPropagation()}}
                        >
                            <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                                <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Products</h2>
                                <button
                                    onClick={() => setFilterOpen(false)}
                                    className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                                >
                                    x
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Verified</label>
                                    <DropDown option={['None', 'Yes', 'No']} selected={verify} setSelected={setVerify} />
                                </div>
                                <div>
                                    <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Is Reimbursable</label>
                                    <DropDown option={['None', 'Yes', 'No']} selected={isReimbursable} setSelected={setIsReimbursable} />
                                </div>
                                <div>
                                    <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Min Price (MAD)</label>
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
                                    <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Max Price (MAD)</label>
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
                            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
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
                                    onClick={() => {
                                        fetchProducts()
                                        setFilterOpen(false)
                                    }}
                                    className="px-5 py-2 text-l text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                                >
                                    Apply filters
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {productOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                        onClick={() => {setProductOpen(null)}}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="bg-white rounded-4xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col"
                            onClick={(e) => {e.stopPropagation()}}
                        >
                            <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                                <h2 className={`text-lg font-bold text-gray-800 truncate ${poppins.className}`}>{productOpen.name}</h2>
                                <button
                                    onClick={() => setProductOpen(null)}
                                    className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                                >
                                    <FaX className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Form</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <MdOutlineMedication className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.form || '—'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Dosage</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiPackage className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.dosage || '—'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Manufacturer</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <MdOutlineFactory className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.manufacturer || '—'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Category</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <MdOutlineCategory className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.category || '—'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">AMM Number</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiHash className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.amm_number ?? '—'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Tableau</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiTag className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {productOpen.tableau ? `Tableau ${productOpen.tableau}` : '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">PPM Price</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiDollarSign className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {productOpen.ppm_price.toFixed(2)} MAD
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Base Remboursement</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiDollarSign className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {productOpen.base_remboursement != null ? `${productOpen.base_remboursement.toFixed(2)} MAD` : '—'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Tarif Reference Code</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <FiFileText className="w-4 h-4 text-gray-400 shrink-0" />
                                            <p className="text-sm font-medium text-gray-900 truncate">{productOpen.code_tarif_reference || '—'}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Product Photo</p>
                                        <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                            <IoMdPhotos className="w-4 h-4 text-gray-400 shrink-0" />
                                            <div className="flex flex-1 justify-center">
                                                <img
                                                    src="https://img.magnific.com/premium-vector/capsule_757131-5184.jpg?semt=ais_hybrid&w=740&q=80"
                                                    alt="Product"
                                                    onClick={() => { setPictureOpen(true) }}
                                                    className="w-16 h-16 object-cover rounded-lg cursor-pointer"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                            <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-between items-center gap-4">
                                {
                                    productOpen.is_reimbursable ?
                                        <div className="flex items-center gap-2 px-2 py-2 text-green-700 font-bold">
                                            <FiCheckCircle className="w-4 h-4"/>
                                            <p>Reimbursable</p>
                                        </div>
                                    :
                                        <div className="flex items-center gap-2 px-2 py-2 text-gray-500 font-bold">
                                            <FiXCircle className="w-4 h-4"/>
                                            <p>Not reimbursable</p>
                                        </div>
                                }
                                {
                                    productOpen.verified ?
                                        <div className="flex items-center gap-2 px-2 py-2 text-green-700 font-bold">
                                            <FaCheck className="w-4 h-4"/>
                                            <p>Verified</p>
                                        </div>
                                    :
                                        <div className="flex items-center gap-2 px-2 py-2 text-red-700 font-bold">
                                            <>
                                                <button
                                                    onClick={() => verifyRejectProduct(productOpen, 0)}
                                                    className="flex items-center gap-2 px-5 py-2 text-l text-white font-bold bg-red-700 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    Reject
                                                    <FaX className="w-4 h-4"/>
                                                </button>
                                                <button
                                                    onClick={() => verifyRejectProduct(productOpen, 1)}
                                                    disabled={acceptLoading}
                                                    className="flex items-center gap-2 px-5 py-2 text-l text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    Verify
                                                    {!acceptLoading ? <FaCheck className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                                </button>
                                            </>
                                        </div>
                                }
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <AnimatePresence>
                {pictureOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                        onClick={() => { setPictureOpen(false) }}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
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
            </AnimatePresence>
            <AnimatePresence>
                {productDelete && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                        onClick={() => setProductDelete(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="bg-white rounded-4xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                            onClick={(e) => {e.stopPropagation()}}
                        >
                            <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                                <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                                <button
                                    onClick={() => setProductDelete(null)}
                                    className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                                >
                                    x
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
            </AnimatePresence>
            <DashTile title="Products Managment" desc="display informations about the Products, accept or reject or remove" />
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-100 sm:max-w-125">
                    <SearchBar value={search} onChange={ (e) => { setSearch(e.target.value); setPage(1) } } placeholder="Search users..." />
                </div>
                <button
                    onClick={ () => setFilterOpen(true) }
                    className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-primary hover:border-primary transition-colors cursor-pointer">
                    <IoFilterSharp size={20} />
                </button>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-4xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="relative overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-center border-collapse">
                        <thead className="border-b border-gray-200">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>manufacturer</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>ppm price</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>is reimbursable</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>verify</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>remove</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {products.length > 0 ? products.map((product => (
                                <tr key={ product.pr_id } className="hover:bg-gray-100 cursor-pointer" onClick={() => setProductOpen(product)}>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { product.name } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { product.manufacturer } </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900"> { product.ppm_price } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        { product.is_reimbursable ? 'reimbursable' : 'not reimbursable'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex items-center justify-center gap-1 text-wrap text-sm font-medium ${
                                            product.verified ? 'text-green-700' :
                                            'text-orange-500'
                                        }`}>
                                            {
                                                product.verified ? <HiOutlineCheckCircle className="w-4 h-4 shrink-0" /> :
                                                <HiOutlineClock className="w-4 h-4 shrink-0" />
                                            }
                                            {product.verified ? 'verified' : 'not verified'}
                                        </div>
                                    </td>
                                    <td>
                                        <button onClick={ (e) => { e.stopPropagation(); setProductDelete(product) } } className="cursor-pointer text-gray-500" >
                                            <TbTrash className="w-5 h-5"/>
                                        </button>
                                    </td>
                                </tr>
                            ))) : <tr><td colSpan={7} className="h-30 text-gray-600">{ !search ? 'couldn\'t fetch for products' : 'no products found' }</td></tr>}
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
                            className="px-4 py-1 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(0) }}
                        > Previous </button>
                        
                        <button 
                            disabled={ page >= totalPages }
                            className="px-4 py-1 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(1) }}
                        > Next </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
