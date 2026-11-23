'use client'

import DashTile from "@/components/DashTitle"
import SearchBar from '../SearchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb"
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import { UsresPharmaciesPageSkeleton } from "@/components/skeletons"
import { useRouter } from 'next/navigation'
import FilterPharmaciesModal, { PharmaciesInterface } from "./components/FilterPharmaciesModal"
import PharmacyDetailsModal from "./components/PharmacyDetailsModal"
import RejectPharmacyModal from "./components/RejectPharmacyModal"
import DeletePharmacyModal from "./components/DeletePharmacyModal"

export default function PharmaciesDashboard() {

    const router = useRouter()

    const [pharmacies, setPharmacies] = useState<PharmaciesInterface[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(true)

    const [pharmacyDelete, setPharmacyDelete] = useState<PharmaciesInterface | null>(null)
    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [pharmacyOpen, setPharmacyOpen] = useState<PharmaciesInterface | null>(null)
    const [rejectOpen, setRejectOpen] = useState<boolean>(false)

    const [search, setSearch] = useState<string>('')
    const [debouncedSearch, setDebouncedSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [status, setStatus] = useState<string>('All status')
    const [city, setCity] = useState<string>('All cities')
    const [region, setRegion] = useState<string>('All regions')
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')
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
                await fetchPharmacies()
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

    function validateDate(date: string, label: string) {
        const newDate = new Date(date)
        if (Number.isNaN(newDate.getTime())) {
            set_toast(`${label} is not a valid date`, 0)
            return false
        }
        return true
    }

    async function fetchPharmacies() {
        try {
            setTableLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            params.append('orderby', orderby)
            if (search?.trim())
                params.append('search', search.trim())
            if (status !== 'All status')
                params.append('status', status.toLowerCase())
            if (region !== 'All regions')
                params.append('region', region)
            if (city !== 'All cities')
                params.append('city', city)
            if (startDate && endDate) {
                if (new Date(startDate) > new Date(endDate)) {
                    set_toast('Start date cannot be after end date', 0)
                    return
                }
            }
            if (startDate) {
                if (!validateDate(startDate, "Start date"))
                    return
                params.append('startDate', new Date(startDate).toISOString())
            }
            if (endDate) {
                if (!validateDate(endDate, "End date"))
                    return
                params.append('endDate', new Date(endDate).toISOString())
            }
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/pharmacies?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setPharmacies(data.pharmacies)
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
        return <UsresPharmaciesPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <FilterPharmaciesModal
                filterOpen={filterOpen}
                setFilterOpen={setFilterOpen}
                orderby={orderby}
                setOrederby={setOrederby}
                status={status}
                setStatus={setStatus}
                region={region}
                setRegion={setRegion}
                city={city}
                setCity={setCity}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                page={page}
                setPage={setPage}
                fetchPharmacies={fetchPharmacies}
            />
            <PharmacyDetailsModal
                pharmacyOpen={pharmacyOpen}
                setPharmacyOpen={setPharmacyOpen}
                setRejectOpen={setRejectOpen}
                fetchPharmacies={fetchPharmacies}
            />
            <RejectPharmacyModal
                rejectOpen={rejectOpen}
                setRejectOpen={setRejectOpen}
                pharmacyOpen={pharmacyOpen}
                setPharmacyOpen={setPharmacyOpen}
                fetchPharmacies={fetchPharmacies}
            />
            <DeletePharmacyModal
                pharmacyDelete={pharmacyDelete}
                setPharmacyDelete={setPharmacyDelete}
                fetchPharmacies={fetchPharmacies}
            />
            <DashTile title="Pharmacies" desc="display informations about the pharmacies, accept, reject, or remove" />
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-100 sm:max-w-125">
                    <SearchBar value={search} onChange={ (e) => { setSearch(e.target.value); setPage(1) } } placeholder="Search pharmacies..." />
                </div>
                <button
                    onClick={ () => setFilterOpen(true) }
                    className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-(--primary) hover:border-(--primary) transition-colors cursor-pointer">
                    <IoFilterSharp size={20} />
                </button>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="relative overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-left border-collapse">
                        <thead className="border-b border-gray-200 bg-gray-100">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>owner</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>Location</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>status</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>created at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}></th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {pharmacies.length > 0 ? pharmacies.map((pharmacy => (
                                <tr
                                    key={ pharmacy.ph_id }
                                    className="hover:bg-green-50 cursor-pointer"
                                    onClick={async () => {
                                        setPharmacyOpen(pharmacy)
                                    }}
                                >
                                    <td className="px-6 py-4 text-wrap font-bold"> { pharmacy.name } </td>
                                    <td className="px-6 py-4 text-wrap text-gray-900"> { pharmacy.users.first_name + ' ' + pharmacy.users.last_name } </td>
                                    <td className="px-6 py-4 text-wrap font-medium text-gray-900">
                                        <p className="font-bold">{ pharmacy.city ? pharmacy.city : '—' }</p>
                                        <p className="text-sm text-gray-500">{ pharmacy.region ? pharmacy.region : '—' }</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className={`inline-flex items-center gap-1 text-wrap font-medium ${
                                            pharmacy.status === 'accepted' ?
                                                'text-(--primary) px-3 rounded-2xl' 
                                            :
                                                'text-orange-600 px-3 rounded-2xl'
                                        }`}>
                                            {
                                                pharmacy.status === 'accepted' ?
                                                    <div className="bg-(--primary) w-2 h-2 rounded-4xl"></div>
                                                :
                                                    <div className="bg-orange-600 w-2 h-2 rounded-4xl"></div>
                                            }
                                            {pharmacy.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-xs text-gray-500"> { new Date(pharmacy.created_at).toLocaleString()} </td>
                                    <td className="text-center">
                                        <button 
                                            onClick={ (e) => { e.stopPropagation(); setPharmacyDelete(pharmacy) } }
                                            className="cursor-pointer text-gray-500 p-2 rounded-lg hover:bg-red-50 hover:text-red-700" >
                                            <TbTrash className="w-5 h-5"/>
                                        </button>
                                    </td>
                                </tr>
                            ))) : <tr><td colSpan={6} className="h-30 text-gray-600 text-center">{ !search && status === 'All status' && region === 'All regions' && city === 'All cities' && !startDate && !endDate ? 'couldn\'t fetch for pharmacies' : 'No Pharmacies found' }</td></tr>}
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
                            className="px-4 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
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
