'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import DatePicker from 'react-datepicker'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import DropDown from '@/components/Dropdown'

export interface UsersInterface {
    user_id: string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    role: 'superadmin' | 'admin' | 'client' | 'pharmacy',
    delete_at: Date | null,
    created_at: string
}

interface FilterUsersModalProps {
    filterOpen: boolean,
    setFilterOpen: Dispatch<SetStateAction<boolean>>,
    orderby: 'desc' | 'asc',
    setOrederby: Dispatch<SetStateAction<'desc' | 'asc'>>,
    role: string,
    setRole: Dispatch<SetStateAction<string>>,
    startDate: string,
    setStartDate: Dispatch<SetStateAction<string>>,
    endDate: string,
    setEndDate: Dispatch<SetStateAction<string>>,
    page: number,
    setPage: Dispatch<SetStateAction<number>>,
    search: string,
    setUsers: Dispatch<SetStateAction<UsersInterface[]>>,
    setTotalPages: Dispatch<SetStateAction<number>>,
    setTableLoading: Dispatch<SetStateAction<boolean>>,
    setPageLoading: Dispatch<SetStateAction<boolean>>
}

export default function FilterUsersModal({
    filterOpen,
    setFilterOpen,
    orderby,
    setOrederby,
    role,
    setRole,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    page,
    setPage,
    search,
    setUsers,
    setTotalPages,
    setTableLoading,
    setPageLoading
}: FilterUsersModalProps) {
    const [filtersLoading, setFiltersLoading] = useState<boolean>(false)

    function validateDate(date: string, label: string) {
        const newDate = new Date(date)
        if (Number.isNaN(newDate.getTime())) {
            set_toast(`${label} is not a valid date`, 0)
            return false
        }
        return true
    }

    async function applyFilters() {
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
            if (startDate && endDate) {
                if (startDate > endDate) {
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

    if (!filterOpen) return null

    return (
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
                            selected={startDate ? new Date(startDate) : null}
                            onChange={(date: Date | null) => { setStartDate(date ? date.toString() : "") }}
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                            wrapperClassName="w-full"
                            placeholderText="Select start date..."
                            dateFormat="yyyy-MM-dd"
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Joined Before</label>
                        <DatePicker
                            selected={endDate ? new Date(endDate) : null}
                            onChange={(date: Date | null) => { setEndDate(date ? date.toString() : "") }}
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
                        onClick={applyFilters}
                        className="flex items-center justify-center gap-1 px-5 py-2 text-l text-white font-bold bg-green-700 hover:opacity-80 rounded-lg transition-colors cursor-pointer"
                    >
                        Apply filters
                        {filtersLoading ? <FaCircleNotch className="w-5 h-5 animate-spin" /> : <></>}
                    </button>
                </div>
            </div>
        </div>
    )
}
