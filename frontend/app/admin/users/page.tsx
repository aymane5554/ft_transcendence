'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState, useRef } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb";
import '@/app/globals.css'
import "react-datepicker/dist/react-datepicker.css"
import DatePicker from "react-datepicker"
import { poppins, inter } from "../ui/fonts"
import { FiUser } from "react-icons/fi"
import { FaStaffSnake } from "react-icons/fa6"
import { MdAdminPanelSettings } from "react-icons/md"
import { set_toast } from "@/utils/toast"
import { UsresPharmaciesProductPageSkeleton } from "@/components/skeletons";
import DropDown from "@/components/Dropdown";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from 'next/navigation'

interface Users {
    user_id :string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin' | 'client' | 'pharmacy',
    delete_at: Date | null,
    created_at: Date
}

export default function UsersDashboard() {
    
    const router = useRouter()

    const [users, setUsers] = useState<Users[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)

    const [search, setSearch] = useState<string>('')
    const [debouncedSearch, setDebouncedSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [role, setRole] = useState<string>('All roles')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')

    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [userDelete, setUserDelete] = useState<Users | null>(null)

    const fetchTokenFlag = useRef(false)
    
    useEffect(() => {
        async function verifyToken() {
            try {
                if (!fetchTokenFlag.current) {
                    const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                    const data = await response.json()
                    if (!response.ok) {
                        set_toast(data.message, 0)
                        router.push('/login-admin')
                        return false
                    }
                    fetchTokenFlag.current = true
                }
                fetchUsers()
                return true
            } catch {}
        }
        verifyToken()
    }, [debouncedSearch, page])

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => { clearTimeout(timer) }
    }, [search])

    async function NextPreviousClick( flag: number ) {
        if (flag === 1) setPage(page + 1)
        else if(flag === 0) setPage(page - 1)
    }

    async function deleteUser(user: Users) {
        try {
            const params = new URLSearchParams()
            params.append('id', user.user_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/delete-user?${params.toString()}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message, 0)
                return
            }
            await fetchUsers()
        } catch(error) {
            console.log(error)
        } finally {
            setDeleteLoading(false)
        }
    }

    async function fetchUsers() {
        try {
            setTableLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            params.append('orderby', orderby)
            if (role !== 'All roles')
                params.append('role', role)
            if (search?.trim())
                params.append('search', search.trim())
            if (startDate)
                params.append('startDate', startDate)
            if (endDate)
                params.append('endDate', endDate)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/users?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok){
                set_toast(data.message, 0)
                return
            }
            setUsers(data.users)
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
            {filterOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => { setFilterOpen(false) }}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col"
                        onClick={(e) => { e.stopPropagation() }}
                    >
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Users</h2>
                            <button
                                onClick={() => setFilterOpen(false)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                x
                            </button>
                        </div>
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Order</label>
                                <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                                    <button
                                        onClick={() => setOrederby('asc')}
                                        className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                        orderby === 'asc' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                                        }`}
                                    >
                                        Ascending
                                    </button>
                                    <button
                                        onClick={() => setOrederby('desc')}
                                        className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                        orderby === 'desc' ? 'bg-white shadow-sm text-primary' : 'text-gray-500'
                                        }`}
                                    >
                                        Descending
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Role</label>
                                <DropDown option={['All roles', 'superadmin', 'admin', 'pharmacy', 'client']} selected={role} setSelected={setRole} />
                            </div>
                            <div>
                                <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Joined After</label>
                                <DatePicker 
                                    selected={ startDate ? new Date(startDate) : null }
                                    onChange={ (date: Date | null) => { setStartDate(date ? date.toString() : "") } }
                                    className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                                    wrapperClassName="w-full"
                                    placeholderText="Select start date..."
                                    dateFormat="yyyy-MM-dd"
                                />
                            </div>
                            <div>
                                <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Joined Before</label>
                                <DatePicker 
                                    selected={ endDate ? new Date(endDate) : null }
                                    onChange={ (date: Date | null) => { setEndDate(date ? date.toString() : "") } }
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
                                    setRole("All roles")
                                    setStartDate("")
                                    setEndDate("")
                                    setOrederby("desc")
                                }}
                                className="px-5 py-2 font-bold text-l bg-gray-50 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                            >
                                Reset filters
                            </button>
                            <button
                                onClick={() => {
                                    fetchUsers()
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
            {userDelete && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => {setUserDelete(null)}}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                            <button
                                onClick={() => setUserDelete(null)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                x
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-gray-600">
                                Are you sure you want to delete this user? This action cannot be undone.
                            </p>
                        </div>
                        <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                            <button
                                onClick={() => setUserDelete(null)}
                                className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    deleteUser(userDelete)
                                    setUserDelete(null)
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
            <DashTile title="Users Managment" desc="display informations about the users or remove them" />
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-100 sm:max-w-125">
                    <SearchBar value={search} onChange={ (e) => { setSearch(e.target.value); setPage(1) } } placeholder="Search users..." />
                </div>
                <button
                    onClick={ () => setFilterOpen(true) }
                    className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-(--primary) hover:border-(--primary) transition-colors cursor-pointer">
                    <IoFilterSharp size={20} />
                </button>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-4xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="relative overflow-x-auto">
                    <table className="w-full table-fixed min-w-200 text-center border-collapse">
                        <thead className="border-b border-gray-200">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>email</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>phone number</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>role</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>created at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>delete at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider ${poppins.className}`}>remove</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {users.length > 0 ? users.map((user => (
                                <tr key={ user.user_id }>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { user.first_name + ' ' + user.last_name } </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900"> { user.email } </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900"> { user.phone } </td>
                                    <td className="px-6 py-4">
                                        <div className={`flex items-center justify-center gap-1 text-wrap text-sm font-medium ${
                                            user.role === 'client' ? 'text-black' :
                                            user.role === 'pharmacy' ? 'text-green-700' :
                                            user.role === 'admin' ? 'text-red-700' :
                                            'text-blue-700'
                                        }`}>
                                            {user.role === 'client' ? <FiUser className="w-4 h-4 shrink-0" /> :
                                            user.role === 'pharmacy' ? <FaStaffSnake className="w-4 h-4 shrink-0" /> :
                                            <MdAdminPanelSettings className="w-4 h-4 shrink-0" />}
                                            {user.role}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900"> { user.created_at.toString().substring(0, 10) } </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        { user.delete_at ?
                                            user.delete_at.toString().substring(0, 10)
                                            :
                                            '-'
                                        }
                                    </td>
                                    <td>
                                        { user.delete_at ?
                                            '-'
                                            :
                                            <button onClick={ (e) => { e.stopPropagation(); setUserDelete(user) } } className="cursor-pointer text-gray-500" >
                                                <TbTrash className="w-5 h-5"/>
                                            </button>
                                        }
                                    </td>
                                </tr>
                            ))) : <tr><td colSpan={7} className="h-30 text-gray-600">{ !search && role === 'All roles' && !startDate && !endDate ? 'couldn\'t fetch for users' : 'no users found' }</td></tr>}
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
