'use client'

import DashTile from "../ui/DashTitle";
import Template from "../ui/Template";
import { Plus_Jakarta_Sans } from 'next/font/google';
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

interface Users {
    id :string,
    name: string,
    email: string,
    role: 'admin' | 'client' | 'pharmacy',
    ban: boolean
}

export default function UsersDashboard() {

    const [users, setusers] = useState<Users[]>([])

    useEffect(() => {
        
    }, [])


    return (
        <div className="flex flex-col gap-6 w-full px-4 sm:px-8 md:px-12 lg:px-16 py-6 sm:py-12">
            
            {/* Title */}
            <h1 className="text-gray-500 text-2xl sm:text-4xl md:text-5xl 2xl:text-5xl font-bold tracking-tight whitespace-normal xl:whitespace-nowrap">
                Users
            </h1>
            {/* SearchBar */}
            <SearchBar />
            {/* Table */}
            <div className="w-full mt-4 bg-white rounded border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1250px] text-center border-collapse">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr className="divide-x divide-gray-200">
                                <th className="w-[300px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="w-[200px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="w-[300px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="w-[150px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="w-[150px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ban</th>
                                <th className="w-[150px] px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Remove</th>
                            </tr>
                        </thead>
                    </table>
                </div>
            </div>
        </div>
    )
}
