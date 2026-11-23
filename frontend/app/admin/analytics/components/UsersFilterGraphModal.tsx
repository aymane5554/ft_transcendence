'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import DatePicker from 'react-datepicker'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { socket } from '@/tools/socket'

export interface UsersStats {
    superadmins: number,
    admins: number,
    pharmacies: number,
    clients: number
}

interface FilterUsersModalProps {
    usersRolesFilterOpen: boolean,
    setUsersRolesFilterOpen: Dispatch<SetStateAction<boolean>>,
    setUsersStats: Dispatch<SetStateAction<UsersStats | null>>,
    usersRolesStartDate: string,
    setUsersRolesStartDate: Dispatch<SetStateAction<string>>,
    usersRolesEndDate: string,
    setUsersRolesEndDate: Dispatch<SetStateAction<string>>,
    usersRolesActive: boolean,
    setUsersRolesActive: Dispatch<SetStateAction<boolean>>
}

export default function UsersFilterGraphModal({
    usersRolesFilterOpen,
    setUsersRolesFilterOpen,
    setUsersStats,
    usersRolesStartDate,
    setUsersRolesStartDate,
    usersRolesEndDate,
    setUsersRolesEndDate,
    usersRolesActive,
    setUsersRolesActive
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

    function getUsersStats(
        usersStatsStartDate: string,
        usersStatsEndDate: string,
        usersStatsActive: boolean
    ) {
        try {
            setFiltersLoading(true)
            if (usersStatsStartDate && usersStatsEndDate) {
                if (new Date(usersStatsStartDate) > new Date(usersStatsEndDate)) {
                    set_toast("The end date can't be before the start date", 0)
                    return
                }
            }
            if (usersStatsStartDate && !validateDate(usersStatsStartDate, 'Start date'))
                return
            if (usersStatsEndDate && !validateDate(usersStatsEndDate, 'End date'))
                return
            socket.emit('users-analytics', {
                active: usersStatsActive,
                ...(usersStatsStartDate ? { startDate: new Date(usersStatsStartDate).toISOString() } : {}),
                ...(usersStatsEndDate ? { endDate: new Date(usersStatsEndDate).toISOString() } : {})
            }, (data: UsersStats) => {
                setUsersStats(data)
                setUsersRolesFilterOpen(false)
            })
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setFiltersLoading(false)
        }
    }

    if (!usersRolesFilterOpen)
        return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => { setUsersRolesFilterOpen(false) }}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Users Roles</h2>
                    <button
                        onClick={() => setUsersRolesFilterOpen(false)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto md:overflow-visible">
                    <div className="sm:col-span-2">
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Active</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                            <button
                                onClick={() => setUsersRolesActive(true)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    usersRolesActive ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                Yes
                            </button>
                            <button
                                onClick={() => setUsersRolesActive(false)}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    !usersRolesActive ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                No
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Joined After</label>
                        <DatePicker
                            selected={usersRolesStartDate ? new Date(usersRolesStartDate) : null}
                            onChange={(date: Date | null) => { setUsersRolesStartDate(date ? date.toString() : "") }}
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                            wrapperClassName="w-full"
                            placeholderText="Select start date..."
                            dateFormat="yyyy-MM-dd"
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Joined Before</label>
                        <DatePicker
                            selected={usersRolesEndDate ? new Date(usersRolesEndDate) : null}
                            onChange={(date: Date | null) => { setUsersRolesEndDate(date ? date.toString() : "") }}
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
                            setUsersRolesStartDate("")
                            setUsersRolesEndDate("")
                            setUsersRolesActive(true)
                        }}
                        className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                    >
                        Reset filters
                    </button>
                    <button
                        onClick={() => getUsersStats(usersRolesStartDate, usersRolesEndDate, usersRolesActive)}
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
