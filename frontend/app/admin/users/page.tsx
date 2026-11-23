'use client'

import DashTile from "../../../components/DashTitle"
import SearchBar from '../SearchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5"
import { FaCircleNotch, FaLock } from "react-icons/fa"
import { TbTrash } from "react-icons/tb"
import { poppins, inter } from "@/tools/fonts"
import { set_toast } from "@/utils/toast"
import { UsresPharmaciesPageSkeleton } from "@/components/skeletons"
import DropDown from "@/components/Dropdown"
import { useRouter } from 'next/navigation'
import FilterUsersModal, { UsersInterface } from "./components/FilterUsersModal"
import DeleteUserModal from "./components/DeleteUserModal"
import ChangeRoleModal from "./components/ChangeRoleModal"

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
                    set_toast(firstData.message ?? "Something went wrong1", 0)
                    router.push('/login-admin')
                    return false
                }
                const secondResponse = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/admin-infos`, { credentials: 'include' })
                const secondData = await secondResponse.json()
                if (!secondResponse.ok) {
                    set_toast(secondData.message ?? "Something went wrong2", 0)
                    router.push('/login-admin')
                    return false
                }
                setRequestUser(secondData.infos)
                await fetchUsers()
                return true
            } catch (error) {
                console.error('Error verifying token:', error)
                set_toast('Something went wrong3', 0)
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
                set_toast(data.message ?? "Something went wrong4", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchUsers()
        } catch {
            set_toast('Something went wrong5', 0)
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
            const params = new URLSearchParams()
            params.append('page', page.toString())
            params.append('orderby', orderby)
            if (role !== 'All roles')
                params.append('role', role)
            if (search?.trim())
                params.append('search', search.trim())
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
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/users?${params.toString()}`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong6", 0)
                return
            }
            setUsers(data.users)
            setTotalPages(data.metadata.totalPages)
            if (data.metadata.totalPages && page > data.metadata.totalPages)
                setPage(data.metadata.totalPages)
            setFilterOpen(false)
        } catch {
            set_toast('Something went wrong7', 0)
        } finally {
            setTableLoading(false)
            setPageLoading(false)
        }
    }

    if (pageLoading)
        return <UsresPharmaciesPageSkeleton />

    return (
        <div className={`flex flex-col gap-6 w-full min-w-0 overflow-x-hidden min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <FilterUsersModal
                filterOpen={filterOpen}
                setFilterOpen={setFilterOpen}
                orderby={orderby}
                setOrederby={setOrederby}
                role={role}
                setRole={setRole}
                startDate={startDate}
                setStartDate={setStartDate}
                endDate={endDate}
                setEndDate={setEndDate}
                page={page}
                setPage={setPage}
                fetchUsers={fetchUsers}
            />
            <DeleteUserModal
                userDelete={userDelete}
                setUserDelete={setUserDelete}
                fetchUsers={fetchUsers}
            />
            <ChangeRoleModal
                pendingUser={pendingUser}
                setPendingUser={setPendingUser}
                newRole={newRole}
                setNewRole={setNewRole}
                tableLoading={tableLoading}
                setTableLoading={setTableLoading}
                fetchUsers={fetchUsers}
            />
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
