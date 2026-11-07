'use client'

import DashTile from "@/components/DashTitle"
import { useEffect, useState } from 'react'
import { FaCircleNotch } from "react-icons/fa"
import '@/app/globals.css'
import "react-datepicker/dist/react-datepicker.css"
import { poppins, inter } from "@/tools/fonts"
import "react-datepicker/dist/react-datepicker.css"
import { TbTrash } from "react-icons/tb";
import { MdLockReset } from "react-icons/md";
import { set_toast } from "@/utils/toast";
import { AdminsPageSkeleton } from "@/components/skeletons";
import { useRouter } from 'next/navigation';
import ConfirmationModal from "@/components/Deleteconfirmemodal"
import { FiUser, FiMail, FiPlus } from "react-icons/fi";
import { toast } from "@/components/ui/toast";
import { ImBlocked } from "react-icons/im";

interface clientsInterface {
    id: string,
    full_name: string,
    email: string,
    created_at: string
}


export default function Public_api_Dashboard() {

    const [clients, setClients] = useState<clientsInterface[]>([])
    const [reseting, setReseting] = useState<boolean>(false);
    const [pageLoading, setPageLoading] = useState<boolean>(true);
    const [clientid, setClientid] = useState<string>('');
    const [confirmdelete, setConfirmdelete] = useState<boolean>(false)
    const [tableLoading, setTableLoading] = useState<boolean>(false)
    const [fullname, setFullname] = useState<string>('')
    const [email, setEmail] = useState<string>('')

    const [submiting, setSubmiting] = useState<boolean>(false)

    useEffect(() => { fetchclients() }, [])

    async function fetchclients() {
        try {
            setTableLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/public_api_clients`, { credentials: 'include' })
            const data = await response.json()
            if (!response.ok){
                set_toast(data.message ?? "Somthing Went Wrong", 0);
                return
            }
            setClients(data)
        } catch {
            set_toast("Somthing Went Wrong", 0);
        } finally {
            setTableLoading(false)
            setPageLoading(false)
        }
    }

    async function deleteClient(id: string) {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/public_api_clients/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            const data = await response.json();
            if (!response.ok) {
                set_toast(data.message ?? "Somthing Went Wrong", 0);
                return
            }
            await fetchclients();
        } catch {
            set_toast("Somthing Went Wrong", 0);
        }
    }

    async function addClient() {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/public_api_clients`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ fullname, email })
            })
            if (!response.ok) {
                const data = await response.json()
                set_toast(data.message ?? "Somthing Went Wrong", 0)
                return
            }
            return
        } catch(error) {
            set_toast("Somthing Went Wrong", 0);
        }finally{
            await fetchclients();
            setFullname("");
            setEmail("");
            setSubmiting(false);
        }
    }

    async function reset_token(id: string) {
        return new Promise(async (resolve, reject) => {
            try{
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/public_api_clients/${id}`, {
                method: 'PATCH',
                credentials: 'include'
            });

            if (!response.ok) {
                const data = await response.json()
                reject(data.message ?? "Somthing Went Wrong");
                return
            }
            resolve(true);
        }catch (err)
        {
            reject("Somthing Went Wrong");
        }
        finally{
            setReseting(false);
        }
        })
    }

    if (pageLoading)
        return <AdminsPageSkeleton />

    return(
        <div className={`flex flex-col gap-6 w-full min-h-screen pb-8 bg-[#F8F9FA] ${inter.className}`}>
            <ConfirmationModal setId={setClientid} id={clientid} func={deleteClient} message="Please Confirm Your Deletion Action" confirmmodal={confirmdelete} setConfirmmodal={setConfirmdelete}/>
            <DashTile title="Public Api Clients" desc="manage public api clients" />
            <div className="w-full grid grid-cols-1 xl:grid-cols-5 gap-6 px-8 xl:px-20">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-160 max-h-175 overflow-hidden xl:col-span-3">
                    <div className="flex justify-center items-center px-6 py-4 border-b border-gray-200">
                        <h2 className={`text-lg font-bold text-(--tertiary)  ${poppins.className}`}>Clients</h2>
                    </div>
                    <div className="relative flex-1 overflow-x-auto">
                        <table className={`w-full text-left transition-all duration-200 ${pageLoading ? 'blur-sm' : ''}`}>
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center ${poppins.className}`}>FullName</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center ${poppins.className}`}>Email</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center ${poppins.className}`}>Create At</th>
                                    <th className={`px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center ${poppins.className}`}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={`${tableLoading ? 'blur' : ''}`}>
                                { clients.length > 0 ?
                                    clients.map((client) => (
                                        <tr key={client.id}>
                                            <td className="px-6 py-5 text-center">
                                                   <p className="text-md text-gray-800">{client.full_name}</p>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <p className="text-md text-gray-800">{client.email}</p>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <p className="text-xs text-gray-500">{new Date(client.created_at).toLocaleString()}</p>
                                            </td>
                                            <td className="px-6 py-5 flex gap-2 items-center justify-center">
                                                <button className={`text-gray-500 text-xl ${reseting ? "hover:text-red-800" :"hover:text-(--primary)"}`} title="Reset Token"
                                                onClick={() => {
                                                    setReseting(true);
                                                    toast.promise(reset_token(client.id), {
                                                        loading: "Reseting Token...",
                                                        success: `New Token Has Been Issused To ${client.full_name}`,
                                                        error: (err) => err,
                                                    }).catch(() => {});
                                                }}
                                                disabled={reseting}
                                                >{reseting ? <ImBlocked />: <MdLockReset /> }</button>
                                                <button className="text-gray-500 text-xl hover:text-red-800"
                                                 onClick={() => { setClientid(client.id); setConfirmdelete(true); }}><TbTrash /></button>
                                            </td>
                                        </tr>
                                    ))
                                :
                                    <tr>
                                        <td colSpan={7} className="h-30 text-center align-middle text-gray-600">
                                            No Public Api Clients found
                                        </td>
                                    </tr>
                                }
                            </tbody>
                        </table>
                        {tableLoading && (
                            <div className="absolute top-0 bottom-0 left-0 right-0 flex items-center justify-center">
                                <FaCircleNotch className="animate-spin text-black" size={24} />
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex flex-col gap-6 xl:col-span-2">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex flex-col gap-6 xl:col-span-2">
                            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className={`text-lg font-bold text-(--tertiary) ${poppins.className}`}>Add Client</h2>
                                    <p className="text-gray-500">create a new public api client</p>
                                </div>
                                <div className="p-6 flex flex-col gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                        <div className="relative flex items-center">
                                            <FiUser className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                                placeholder='Ahmed Roudani'
                                                value={fullname}
                                                onChange={(e) => setFullname(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                                        <div className="relative flex items-center">
                                            <FiMail className="w-5 h-5 text-gray-400 absolute left-3" />
                                            <input
                                                className='py-3 pr-10 pl-10 text-sm text-black bg-white outline-none rounded-lg border-2 border-gray-300 w-full focus:border-green-700'
                                                placeholder='name@example.com'
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {setSubmiting(true); addClient();}}
                                        disabled={submiting}
                                        className="w-full flex items-center justify-center gap-2 px-5 py-2.5 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg cursor-pointer disabled:opacity-15 disabled:cursor-default">
                                        {submiting ? "Submitting...": "Add"}
                                        <FiPlus className={`w-4 h-4 ${submiting ? 'hidden' : ''}`} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}