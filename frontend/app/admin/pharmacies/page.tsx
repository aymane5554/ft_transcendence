'use client'

import DashTile from "../ui/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaTrash } from "react-icons/fa"
import Select from 'react-select'
import '../globals.css'
import "react-datepicker/dist/react-datepicker.css"
import DatePicker from "react-datepicker"
import { poppins, inter } from "../ui/fonts"
import { FiUser } from "react-icons/fi"
import { FaStaffSnake } from "react-icons/fa6"
import { MdAdminPanelSettings } from "react-icons/md"
import { setToast } from "@/tools/toast"

interface Users {
    user_id :string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'admin' | 'client' | 'pharmacy',
    created_at: Date
}

export default function PharmaciesDashboard() {

    const [pageLoading, setPageLoading] = useState<boolean>(false)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    const [pharmacies, setPharmacies] = useState<Users[]>([])
    const [users, setUsers] = useState<Users[]>([])
    const [search, setSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [role, setRole] = useState<string>('')
    const [city, setCity] = useState<string>('')
    const [region, setRegion] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)
    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')

    // useEffect(() => {
    //     fetchPharmacies()
    // }, [page, search])

    async function NextPreviousClick( flag: number ) {
        if (flag === 1)
            setPage(page + 1)
        else if(flag === 0)
            setPage(page - 1)
    }

    async function deletePharmacy(user_id: string) {
        try {
            
        } catch(error) {
            console.log(error)
        }
    }

    async function fetchPharmacies() {
        try {
            
        } catch(error) {
            console.log(error)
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
                        <div className="hidden xl:flex flex-none w-full xl:w-auto justify-center xl:justify-end">
                            <div className="w-12 h-12 sm:w-14 sm:h-14 2xl:w-16 2xl:h-16 shrink-0 bg-gray-200 rounded-full"></div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                    <div className="w-full max-w-[400px] sm:max-w-[500px] h-12 bg-gray-200 rounded-xl"></div>
                    <div className="h-12 w-12 rounded-xl bg-gray-200"></div>
                </div>
                <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full table-fixed min-w-[800px] text-center border-collapse">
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
            <DashTile title="User Managment" desc="display informations about the users or remove them" />
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-[400px] sm:max-w-[500px]">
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
                    <table className="w-full table-fixed min-w-[800px] text-center border-collapse">
                        <thead className="border-b border-gray-200">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>onwer</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>phone number</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>region</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>city</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>created at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>remove</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {users.map((user => (
                                <tr key={ user.user_id } className="curs">
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { user.first_name + ' ' + user.last_name } </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900"> { user.email } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { user.phone } </td>
                                    <td className="px-6 py-4 align-middle">
                                        <div className={`flex items-center justify-center gap-2 text-wrap text-sm font-medium ${
                                            user.role === 'client' ? 'text-black' : 
                                            user.role === 'pharmacy' ? 'text-green-600' : 
                                            'text-red-600'
                                        }`}>
                                            {user.role === 'client' ? <FiUser className="w-4 h-4" /> :
                                            user.role === 'pharmacy' ? <FaStaffSnake className="w-4 h-4" /> :
                                            <MdAdminPanelSettings className="w-4 h-4" />}
                                            {user.role}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { user.created_at.toString().substring(0, 10) } </td>
                                    <td>
                                        <button onClick={ () => deletePharmacy(user.user_id) } className="cursor-pointer text-red-600" >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            )))}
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
