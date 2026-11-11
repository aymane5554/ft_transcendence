'use client'

import DashTile from "../../../components/DashTitle"
import  SearchBar from '../SearchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch } from "react-icons/fa"
import { TbTrash } from "react-icons/tb";
import DatePicker from "react-datepicker"
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import { UsresPharmaciesPageSkeleton } from "@/components/skeletons";
import DropDown from "@/components/Dropdown";
import { useRouter } from 'next/navigation'
import { FaLock } from "react-icons/fa";
import { FaX } from "react-icons/fa6";

interface UsersInterface {
    user_id :string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin' | 'client' | 'pharmacy',
    delete_at: Date | null,
    created_at: string
}

export interface AdminInfosInterface {
    user_id : string,
    role: "admin" | "superadmin",
    email: string,
    first_name: string,
    last_name: string,
    googleLogged: boolean
}

export default function UsersDashboard() {
    
    const router = useRouter()

    const [users, setUsers] = useState<UsersInterface[]>([])

    const [pageLoading, setPageLoading] = useState<boolean>(true)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    const [deleteLoading, setDeleteLoading] = useState<boolean>(false)
    const [filtersLoading, setFiltersLoading] = useState<boolean>(false)

    const [search, setSearch] = useState<string>('')
    const [debouncedSearch, setDebouncedSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [role, setRole] = useState<string>('All roles')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1)
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')

    const [filterOpen, setFilterOpen] = useState<boolean>(false)
    const [userDelete, setUserDelete] = useState<UsersInterface | null>(null)

    const [pendingUser, setPendingUser] = useState<UsersInterface | null>(null)
    const [newRole, setNewRole] = useState('')

    const [requestUser, setRequestUser] = useState<AdminInfosInterface>()
    
    const roleColor = (role: string) =>
        role === 'client' ? 'bg-gray-400 text-white' :
        role === 'pharmacy' ? 'bg-(--primary) text-white' :
        role === 'admin' ? 'bg-(--secondary) text-(--tertiary)' :
        'bg-(--tertiary) text-white'

    useEffect(() => {
        async function verifyToken() {
            try {
                const firstResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/verify-token`, { credentials: 'include' })
                const firstData = await firstResponse.json()
                if (!firstResponse.ok) {
                    set_toast(firstData.message ?? "Something went wrong", 0)
                    router.push('/login-admin')
                    return false
                }
                const secondResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/admin-infos`, { credentials: 'include' })
                const secondData = await secondResponse.json()
                if (!secondResponse.ok) {
                    set_toast(secondData.message ?? "Something went wrong", 0)
                    router.push('/login-admin')
                    return false
                }
                console.log(secondData.infos)
                setRequestUser(secondData.infos)
                await fetchUsers()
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

    function askConfirm(user: UsersInterface, role: string) {
        if (role === user.role)
            return
        setNewRole(role)
        setPendingUser(user)
    }

    async function NextPreviousClick( flag: number ) {
        if (flag === 1) setPage(page + 1)
        else if(flag === 0) setPage(page - 1)
    }

    async function deleteUser(user: UsersInterface) {
        try {
            setDeleteLoading(true)
            const params = new URLSearchParams()
            params.append('id', user.user_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/delete-user?${params.toString()}`, {
                method: 'DELETE',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            await fetchUsers()
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setDeleteLoading(false)
        }
    }

    async function cancelDeleteUser(user: UsersInterface) {
        try {
            const params = new URLSearchParams()
            params.append('id', user.user_id)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/cancel-delete-user?${params.toString()}`, {
                method: 'PATCH',
                credentials: 'include'
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchUsers()
        } catch {
            set_toast('Something went wrong', 0)
        }
    }

    function deleteIn(delete_at: Date ) {
        const diff = new Date(delete_at).getTime() - Date.now()
        const houres = Math.ceil(diff / (1000 * 60 * 60))
        if (houres < 24)
            return `Deletes in ${houres}h`
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
        if (days === 1)
            return 'Deletes tomorrow'
        return `Deletes in ${days} days`
    }

    async function updateRole(user: UsersInterface) {
        try {
            setTableLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/update-user-role`, {
                method: 'PATCH',
                credentials: 'include',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ id: user.user_id, role: newRole })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchUsers()
            setPendingUser(null)
            return
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setTableLoading(false)
        }
    }

    function validateDate(date: string, label: string) {
        const newDate = new Date(date)
        if (Number.isNaN(newDate.getTime())) {
            set_toast(`${label} is not a valid date`, 0)
            return false
        }
        return true
    }

    async function fetchUsers() {
        try {
            setTableLoading(true)
            setFiltersLoading(true)
            const params = new URLSearchParams()
            params.append('page', page.toString())
            params.append('orderby', orderby)
            if (role !== 'All roles')
                params.append('role', role)
            if (search?.trim())
                params.append('search', search.trim())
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
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/users?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok){
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            setUsers(data.users)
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

    if (pageLoading)
        return <UsresPharmaciesPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-w-0 overflow-x-hidden min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            {filterOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => { setFilterOpen(false) }}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                        onClick={(e) => { e.stopPropagation() }}
                    >
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Users</h2>
                            <button
                                onClick={() => setFilterOpen(false)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto md:overflow-visible">
                            <div>
                                <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Order</label>
                                <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                                    <button
                                        onClick={() => setOrederby('asc')}
                                        className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                        orderby === 'asc' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                        }`}
                                    >
                                        Ascending
                                    </button>
                                    <button
                                        onClick={() => setOrederby('desc')}
                                        className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                        orderby === 'desc' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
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
                                className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                            >
                                Reset filters
                            </button>
                            <button
                                onClick={fetchUsers}
                                className="flex items-center justify-center gap-1 px-5 py-2 text-l text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                            >
                                Apply filters
                                {
                                    filtersLoading ?
                                        <FaCircleNotch className="w-5 h-5 animate-spin" />
                                    :
                                        <></>
                                }
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {userDelete && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
                    onClick={() => {setUserDelete(null)}}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                            <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Confirm Deletion</h2>
                            <button
                                onClick={() => setUserDelete(null)}
                                className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                                <FaX className="w-4 h-4" />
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
                    </div>
                </div>
            )}
            {pendingUser && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => {setPendingUser(null)}}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => {e.stopPropagation()}}
                    >
                        <h2 className="text-lg font-extrabold">Change role for {pendingUser.first_name + ' ' + pendingUser.last_name} to {newRole}?</h2>
                        <p className="mt-2 text-sm text-gray-500">Their permissions change as soon as you confirm.</p>
                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                onClick={() => {
                                    setPendingUser(null)
                                    setNewRole('')
                                }}
                                disabled={tableLoading}
                                className="rounded-xl border border-gray-300 px-5 py-2 text-sm font-bold cursor-pointer">
                                Cancel
                            </button>
                            <button onClick={() => updateRole(pendingUser)} disabled={tableLoading}
                                className="rounded-xl bg-(--tertiary) hover:opacity-80 px-5 py-2 text-sm font-bold text-white disabled:opacity-60 cursor-pointer">
                                {tableLoading ? 'Saving...' : 'Change role'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <DashTile title="Users" desc="display informations about the users, change their roles or remove them" />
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
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 min-w-0 bg-white rounded-xl border border-gray-300 shadow-sm">
                <div className="relative overflow-x-auto">
                    <table className="w-full min-w-200 text-left border-collapse">
                        <thead className="border-b border-gray-200 bg-gray-100">
                            <tr>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap rounded-tl-xl ${poppins.className}`}>name</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${poppins.className}`}>phone number</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${poppins.className}`}>role</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${poppins.className}`}>created at</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap text-center ${poppins.className}`}>Status</th>
                                <th className={`px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap text-right rounded-tr-xl ${poppins.className}`}>Action</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y divide-gray-200 ${tableLoading ? 'blur' : ''}`}>
                            {users.length > 0 ? users.map((user) => (
                                <tr key={user.user_id}>
                                    <td className="px-3 xl:px-6 py-4 text-sm font-medium text-gray-900">
                                        <div className="flex items-center gap-4">
                                            <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full bg-green-100 text-xs font-semibold uppercase text-(--tertiary)">
                                                {user.first_name[0] + user.last_name[0]}
                                            </div>
                                            <div className="flex flex-col">
                                                <p className="font-bold text-lg">{user.first_name + ' ' + user.last_name}</p>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{user.phone}</td>
                                    <td className="px-6 py-4">
                                        {user.role === 'client' || user.role === 'pharmacy' ? (
                                            <div className="w-36">
                                                <DropDown
                                                    option={['client', 'pharmacy']}
                                                    selected={user.role}
                                                    setSelected={(role) => askConfirm(user, role)}
                                                    className={`inline-flex items-center gap-1 text-sm px-2 py-1 font-bold rounded-2xl cursor-pointer hover:brightness-95 [&_svg]:text-current [&_svg]:size-3.5 ${roleColor(user.role)}`}
                                                />
                                            </div>
                                        ) : (
                                            <div className={`inline-flex items-center gap-1 text-sm px-2 py-1 font-bold rounded-2xl ${roleColor(user.role)}`}>
                                                {user.role}
                                                <FaLock />
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-xs text-gray-500"> { new Date(user.created_at).toLocaleString()} </td>
                                    <td className="px-6 py-4 text-sm text-center font-medium text-gray-900">
                                        {user.delete_at
                                            ? <p className="text-sm font-semibold text-orange-700">{deleteIn(user.delete_at)}</p>
                                            : 'Active'}
                                    </td>
                                    <td className="text-right pr-8">
                                        {user.user_id !== requestUser?.user_id && user.delete_at && (
                                            (user.role === 'admin' || user.role === 'superadmin') && requestUser?.role !== 'superadmin' ?
                                                <>
                                                </>
                                            :
                                                <p
                                                    onClick={() => cancelDeleteUser(user)}
                                                    className="text-md text-(--tertiary) font-semibold hover:underline cursor-pointer">
                                                    cancel
                                                </p>
                                        )}
                                        {user.user_id !== requestUser?.user_id && !user.delete_at && (
                                            (user.role === 'admin' || user.role === 'superadmin') && requestUser?.role !== 'superadmin' ?
                                                <>
                                                </>
                                            :
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setUserDelete(user) }}
                                                    className="cursor-pointer text-gray-500 p-2 rounded-lg hover:bg-red-50 hover:text-red-700"
                                                >
                                                    <TbTrash className="w-5 h-5" />
                                                </button>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="h-30 text-gray-600 text-center">
                                        {!search && role === 'All roles' && !startDate && !endDate ? "couldn't fetch for users" : 'no users found'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    {tableLoading && (
                        <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                            <FaCircleNotch className="animate-spin text-black" size={24} />
                        </div>
                    )}
                </div>

                <div className="px-6 py-2 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-500 text-center sm:text-left">Showing {!totalPages ? '0' : page} of {totalPages} pages</p>
                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1}
                            className="px-5 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(0) }}
                        > Previous </button>
                        <button
                            disabled={page >= totalPages}
                            className="px-5 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousClick(1) }}
                        > Next </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
