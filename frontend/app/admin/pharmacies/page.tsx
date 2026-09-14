'use client'

import DashTile from "../ui/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaTrash } from "react-icons/fa"
import Select from 'react-select'
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "../ui/fonts"
import { setToast } from "@/tools/toast"
import "react-datepicker/dist/react-datepicker.css"
import DatePicker from "react-datepicker"
import { HiOutlineCheckCircle, HiOutlineClock, HiOutlineXCircle } from "react-icons/hi2";
import { FaX } from "react-icons/fa6";
import { FaCheck } from "react-icons/fa";
import { FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiEye } from "react-icons/fi";
import { IoMdPhotos } from "react-icons/io";
import { IoCart } from "react-icons/io5";
import { div } from "framer-motion/client";
import { IoSend } from "react-icons/io5";

interface Users {
    first_name: string,
    last_name: string,
    email: string
}

interface Pharmacies {
    ph_id :string,
    name: string,
    city: string,
    region: string,
    phone: string,
    views: number,
    status: 'pending' | 'accepted' | 'rejected',
    created_at: Date,
    users: Users
}

export default function PharmaciesDashboard() {

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(true)
    const [acceptLoading, setAcceptLoading] = useState<boolean>(false)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [sendMessageLoading, setSendMessageLoading] = useState<boolean>(false)
    const [pharmacyDelete, setPharmacyDelete] = useState<Pharmacies | null>(null)
    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [pharmacyOpen, setPharmacyOpen] = useState<Pharmacies | null>(null)
    const [rejectOpen, setRejectOpen] = useState<boolean>(false)
    const [pharmacies, setPharmacies] = useState<Pharmacies[]>([])
    const [search, setSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [status, setStatus] = useState<'pending' | 'accepted' | 'rejected' | ''>('')
    const [city, setCity] = useState<string>('')
    const [region, setRegion] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')
    const [rejectMessage, setRejectMessage] = useState<string>('')

    useEffect(() => {
        fetchPharmacies()
    }, [page, search])

    async function NextPreviousClick(flag: number) {
        if (flag === 1) setPage(page + 1)
        else if(flag === 0) setPage(page - 1)
    }

    async function rejectPharmacy(message: string, pharmacy: Pharmacies | null) {
        try {
            setSendMessageLoading(true)
            const response = await fetch('http://localhost:4500/admin/accept-reject-pharmacy', {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: 'accepted', ph_id: pharmacy?.ph_id, email: pharmacy?.users.email, message })
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            await fetchPharmacies()
        } catch(error) {
            console.log(error)
        } finally {
            setSendMessageLoading(false)
        }
    }

    async function acceptPharmacy(pharmacy: Pharmacies) {
        try {
            setAcceptLoading(true)
            const response = await fetch('http://localhost:4500/admin/accept-reject-pharmacy', {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: 'accepted', ph_id: pharmacy.ph_id, email: pharmacy.users.email })
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            await fetchPharmacies()
        } catch(error) {
            console.log(error)
        } finally {
            setAcceptLoading(false)
        }
    }

    async function deletePharmacy(pharmacy: Pharmacies) {
        try {
            setDeleteLoading(true)
            const params = new URLSearchParams()
            params.append('id', pharmacy.ph_id)
            const response = await fetch(`http://localhost:4500/admin/delete-pharmacy?${params.toString()}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            await fetchPharmacies()
        } catch(error) {
            console.log(error)
        } finally {
            setDeleteLoading(false)
        }
    }

    async function fetchPharmacies() {
        try {
            setTableLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            params.append('orderby', orderby)
            if (search?.trim())
                params.append('search', search.trim())
            if (status)
                params.append('status', status)
            if (region)
                params.append('region', region)
            if (city)
                params.append('city', city)
            if (startDate)
                params.append('startDate', startDate)
            if (endDate)
                params.append('endDate', endDate)
            const response = await fetch(`http://localhost:4500/admin/pharmacies?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                setToast(data.message, 0)
                return
            }
            setPharmacies(data.pharmacies)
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

    if (pageLoading) {
        return (
            <div className="flex flex-1 flex-col gap-6 w-full h-screen pb-8 bg-[#F8F9FA] animate-pulse">
                <div className="w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-12">
                    <div className="flex flex-col xl:flex-row justify-between items-center gap-4 sm:gap-8 w-full">
                        <div className="flex-1 w-full xl:min-w-max flex flex-col items-center xl:items-start">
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

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            {pharmacyOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm" onClick={() => {setPharmacyOpen(null)}}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col" onClick={(e) => {e.stopPropagation()}}>
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>{pharmacyOpen.name}</h2>
                            <button
                                onClick={() => setPharmacyOpen(null)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Owner</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiUser className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {pharmacyOpen.users.first_name} {pharmacyOpen.users.last_name}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Phone</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiPhone className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">{pharmacyOpen.phone}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">region</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiMapPin className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {pharmacyOpen.region}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">city</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiMapPin className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {pharmacyOpen.city}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Email</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiMail className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">{pharmacyOpen.users.email}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Views</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiEye className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">{pharmacyOpen.views}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Created At</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <FiCalendar className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {pharmacyOpen.created_at.toString().substring(0, 10)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1">
                                <div>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Photos</p>
                                    <div className="flex items-center gap-2 bg-gray-100 border border-gray-200 rounded-lg px-3 py-2">
                                        <IoMdPhotos className="w-4 h-4 text-gray-400 shrink-0" />
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-4">
                            {
                                pharmacyOpen.status === 'pending' ?
                                    <>
                                        <button
                                            onClick={() => { setRejectOpen(true) }}
                                            className="flex items-center gap-2 px-5 py-2 text-l text-red-700 font-bold bg-gray-100 hover:bg-red-100 border-2 border-red-700 rounded-lg transition-colors cursor-pointer"
                                        >
                                            Reject
                                            <FaX className="w-4 h-4"/> 
                                        </button>
                                        <button
                                            onClick={() => acceptPharmacy(pharmacyOpen)}
                                            disabled={acceptLoading}
                                            className="flex items-center gap-2 px-5 py-2 text-l text-green-700 font-bold bg-gray-100 hover:bg-green-100 border-2 border-green-700 rounded-lg transition-colors cursor-pointer"
                                        >
                                            Accept
                                            {!acceptLoading ? <FaCheck className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                        </button>
                                    </>
                                :
                                pharmacyOpen.status === 'accepted' ?
                                <div className="flex items-center gap-2 px-2 py-2 text-green-700 font-bold">
                                    <FaCheck className="w-4 h-4"/>
                                    <p>Accepted</p>
                                </div>
                                :
                                <div className="flex items-center gap-2 px-2 py-2 text-red-700 font-bold">
                                    <FaX className="w-4 h-4"/>
                                    <p>Rejected</p>
                                </div>
                            }
                        </div>
                    </div>
                </div>
            )}
            {rejectOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm" onClick={() => { setRejectOpen(false); setRejectMessage('') }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"  onClick={(e) => {e.stopPropagation()}}>
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Rejection message</h2>
                            <button
                                onClick={() => { setRejectOpen(false); setRejectMessage('') }}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-4">
                            <p className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Reject reason (this message will be sent via email)</p>
                            <textarea
                                value={rejectMessage}
                                onChange={(e) => setRejectMessage(e.target.value)}
                                placeholder="Explain why this pharmacy is being rejected..."
                                rows={10}
                                className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-500 resize-none"
                            />
                        </div>
                        <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                            <button
                                disabled={!rejectMessage.trim() ? true : false}
                                onClick={() => { rejectPharmacy(rejectMessage, pharmacyOpen) }}
                                className="flex items-center gap-2 px-5 py-2 text-l text-green-700 font-bold bg-gray-100 hover:bg-green-100 border-2 border-green-700 rounded-lg transition-colors cursor-pointer"
                            >
                                Send
                                {!sendMessageLoading ? <IoSend className="w-4 h-4"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {pharmacyDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm" onClick={() => setPharmacyDelete(null)}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col"  onClick={(e) => {e.stopPropagation()}}>
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                            <button
                                onClick={() => setPharmacyDelete(null)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-gray-600">
                                Are you sure you want to delete this pharmacy? This action cannot be undone.
                            </p>
                        </div>
                        <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                            <button
                                onClick={() => setPharmacyDelete(null)}
                                className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => { deletePharmacy(pharmacyDelete); setPharmacyDelete(null) }}
                                disabled={deleteLoading}
                                className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-red-700 hover:bg-red-600 rounded-lg transition-colors cursor-pointer"
                            >
                                {!deleteLoading ? <FaTrash className="w-3 h-3"/> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <DashTile title="Pharmacies Managment" desc="display informations about the users or remove them" />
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
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="relative overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-center border-collapse">
                        <thead className="border-b border-gray-200">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>onwer</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>region</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>city</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>status</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>created at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>remove</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {pharmacies.length > 0 ? pharmacies.map((pharmacy => (
                                <tr key={ pharmacy.ph_id } className="hover:bg-gray-100 cursor-pointer" onClick={() => setPharmacyOpen(pharmacy)}>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { pharmacy.name } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { pharmacy.users.first_name + ' ' + pharmacy.users.last_name } </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900"> { pharmacy.region } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { pharmacy.city } </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex items-center justify-center gap-1 text-wrap text-sm font-medium ${
                                            pharmacy.status === 'accepted' ? 'text-green-700' :
                                            pharmacy.status === 'rejected' ? 'text-red-700' :
                                            'text-orange-500'
                                        }`}>
                                            {pharmacy.status === 'accepted' ? <HiOutlineCheckCircle className="w-4 h-4 shrink-0" /> :
                                            pharmacy.status === 'rejected' ? <HiOutlineXCircle className="w-4 h-4 shrink-0" /> :
                                            <HiOutlineClock className="w-4 h-4 shrink-0" />}
                                            {pharmacy.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { pharmacy.created_at.toString().substring(0, 10) } </td>
                                    <td>
                                        <button onClick={ (e) => { e.stopPropagation(); setPharmacyDelete(pharmacy) } } className="cursor-pointer text-red-700" >
                                            <FaTrash className="w-5 h-5"/>
                                        </button>
                                    </td>
                                </tr>
                            ))) : <tr><td colSpan={7} className="h-30 text-gray-600">{ !search && !status && !region && !city && !startDate && !endDate ? 'couldn\'t fetch for pharmacies' : 'No Pharmacies found' }</td></tr>}
                        </tbody>
                    </table>
                    {tableLoading && (
                        <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                            <FaCircleNotch className="animate-spin text-black" size={24} />
                        </div>
                    )}
                </div>
                <div className="px-6 py-2 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-500 text-center sm:text-left">Showing { !totalPages ? '0' : page} of {totalPages} pages</p>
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
