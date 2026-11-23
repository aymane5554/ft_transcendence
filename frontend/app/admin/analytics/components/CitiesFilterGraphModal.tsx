'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import DatePicker from 'react-datepicker'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import DropDown from '@/components/Dropdown'
import { moroccoRegions } from '@/tools/regions'
import { socket } from '@/tools/socket'
import { GraphStatsInterface } from './ProductsFilterGraphModal'

interface CityStats {
    cities: GraphStatsInterface[]
}

interface FilterCitiesGraphModalProps {
    citiesFilterOpen: boolean,
    setCitiesFilterOpen: Dispatch<SetStateAction<boolean>>,
    setCitiesStats: Dispatch<SetStateAction<GraphStatsInterface[]>>,
    citiesStatus: 'accepted' | 'pending',
    setCitiesStatus: Dispatch<SetStateAction<'accepted' | 'pending'>>,
    citiesRegion: string,
    setCitiesRegion: Dispatch<SetStateAction<string>>,
    citiesStartDate: string,
    setCitiesStartDate: Dispatch<SetStateAction<string>>,
    citiesEndDate: string,
    setCitiesEndDate: Dispatch<SetStateAction<string>>
}

export default function CitiesFilterGraphModal({
    citiesFilterOpen,
    setCitiesFilterOpen,
    setCitiesStats,
    citiesStatus,
    setCitiesStatus,
    citiesRegion,
    setCitiesRegion,
    citiesStartDate,
    setCitiesStartDate,
    citiesEndDate,
    setCitiesEndDate
}: FilterCitiesGraphModalProps) {
    const [filtersLoading, setFiltersLoading] = useState<boolean>(false)

    function validateDate(date: string, label: string) {
        const newDate = new Date(date)
        if (Number.isNaN(newDate.getTime())) {
            set_toast(`${label} is not a valid date`, 0)
            return false
        }
        return true
    }

    function getCitiesStats(
        getCitiesRegion: string,
        getCitiesStatus: 'accepted' | 'pending',
        getCitiesStartDate: string,
        getCitiesEndDate: string
    ) {
        try {
            setFiltersLoading(true)
            if (getCitiesStartDate && getCitiesEndDate) {
                if (new Date(getCitiesStartDate) > new Date(getCitiesEndDate)) {
                    set_toast("The end date can't be before the start date", 0)
                    return
                }
            }
            if (getCitiesStartDate && !validateDate(getCitiesStartDate, 'Start date'))
                return
            if (getCitiesEndDate && !validateDate(getCitiesEndDate, 'End date'))
                return
            socket.emit('cities-analytics', {
                region: getCitiesRegion,
                status: getCitiesStatus,
                ...(getCitiesStartDate ? { startDate: new Date(getCitiesStartDate).toISOString() } : {}),
                ...(getCitiesEndDate ? { endDate: new Date(getCitiesEndDate).toISOString() } : {})
            }, (data: CityStats) => {
                setCitiesStats(data.cities)
                setCitiesFilterOpen(false)
            })
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setFiltersLoading(false)
        }
    }

    if (!citiesFilterOpen)
        return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => { setCitiesFilterOpen(false) }}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl max-h-[90vh] w-full max-w-2xl flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Filter Cities</h2>
                    <button
                        onClick={() => setCitiesFilterOpen(false)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 overflow-y-auto md:overflow-visible">
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Status</label>
                        <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                            <button
                                onClick={() => setCitiesStatus('accepted')}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    citiesStatus === 'accepted' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                Accepted
                            </button>
                            <button
                                onClick={() => setCitiesStatus('pending')}
                                className={`${poppins.className} px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                    citiesStatus === 'pending' ? 'bg-white shadow-sm text-(--tertiary)' : 'text-gray-500'
                                }`}
                            >
                                Pending
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Region</label>
                        <DropDown
                            option={Array.from(moroccoRegions.keys())}
                            selected={citiesRegion}
                            setSelected={setCitiesRegion}
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Created After</label>
                        <DatePicker
                            selected={citiesStartDate ? new Date(citiesStartDate) : null}
                            onChange={(date: Date | null) => { setCitiesStartDate(date ? date.toString() : "") }}
                            className="w-full border-2 border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-green-800 focus:ring-1 focus:ring-green-600 cursor-pointer"
                            wrapperClassName="w-full"
                            placeholderText="Select start date..."
                            dateFormat="yyyy-MM-dd"
                        />
                    </div>
                    <div>
                        <label className={`block text-sm font-semibold text-gray-700 mb-2 ${poppins.className}`}>Created Before</label>
                        <DatePicker
                            selected={citiesEndDate ? new Date(citiesEndDate) : null}
                            onChange={(date: Date | null) => { setCitiesEndDate(date ? date.toString() : "") }}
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
                            setCitiesStartDate("")
                            setCitiesEndDate("")
                            setCitiesStatus("accepted")
                            setCitiesRegion("Tanger-Tetouan-Al Hoceima")
                        }}
                        className="px-5 py-2 font-bold text-l bg-gray-100 hover:bg-gray-200 border-2 border-gray-300 rounded-lg transition-colors cursor-pointer"
                    >
                        Reset filters
                    </button>
                    <button
                        onClick={() => getCitiesStats(citiesRegion, citiesStatus, citiesStartDate, citiesEndDate)}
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
