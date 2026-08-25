'use client'

import DashTile from "../ui/DashTitle";
import Template from "../ui/Template";
import { Plus_Jakarta_Sans } from 'next/font/google';
import  SearchBar from '../ui/nav_comps/searchBar'
import { useEffect, useState } from 'react'
import { IoFilterSharp } from "react-icons/io5";
import { FaTrash } from "react-icons/fa";

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
})

interface Users {
    id :string,
    name: string,
    email: string,
    phone: string,
    role: 'admin' | 'client' | 'pharmacy',
    created_at: string
}

export default function UsersDashboard() {

    const [users, setUsers] = useState<Users[]>([])
    const [search, setSearch] = useState<string>('')
    const [orderby, setOrederby] = useState<'desc' | 'asc'>('desc')
    const [role, setRole] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [totalPages, setTotalPages] = useState<number>(1000000)

    useEffect(() => {
        
    }, [])

    function NextPreviousPageClick( flag: number ) {
        if (flag)
            setPage(page + 1)
        else
            setPage(page - 1)
    }

    return (
        <div className="flex flex-col gap-6 w-full min-h-screen bg-[#F8F9FA]">
            <DashTile title="User Managment" desc="display informations about the users or remove them" />
            <div className="flex flex-row items-center justify-center md:justify-start gap-4 mx-6 2xl:mx-16 min-[3840px]:mx-32">
                <div className="w-full max-w-[400px] sm:max-w-[500px]">
                    <SearchBar value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users..." />
                </div>
                <button className="flex items-center justify-center h-12 w-12 border border-gray-300 rounded-xl bg-white text-gray-500 hover:text-primary hover:border-primary transition-colors cursor-pointer">
                    <IoFilterSharp size={20} />
                </button>
            </div>
            <div className="mx-6 2xl:mx-16 min-[3840px]:mx-32 bg-white rounded-2xl border border-gray-300 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed min-w-[800px] text-center border-collapse">
                        <thead className="border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">name</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">email</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">phone number</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">role</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">created at</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">remove</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {users.map((user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        {user.name}
                                    </td>
                                    <td className="px-6 py-4 text-wrap break-all text-sm font-medium text-gray-900">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        {user.phone}
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        {user.role}
                                    </td>
                                    <td className="px-6 py-4 text-wrap text-sm font-medium text-gray-900">
                                        {user.created_at}
                                    </td>
                                    <td>
                                        <button 
                                            onClick={() => console.log(`Deleting user ${user.id}`)}
                                            className="cursor-pointer text-red-600"
                                        >
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            )))}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-2 border-t border-gray-200 flex items-center justify-between">
                    <p className="text-sm text-gray-500 text-center sm:text-left">Showing 1 of 1 users</p>
                    <div className="flex gap-2">
                        <button 
                            disabled={ page === 1 }
                            className="px-4 py-1 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousPageClick(0) }}
                        > Previous </button>
                        
                        <button 
                            disabled={ page === totalPages }
                            className="px-4 py-1 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
                            onClick={() => { NextPreviousPageClick(1) }}
                        > Next </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
