'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch, FaCheck } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { MdOutlineAddPhotoAlternate } from 'react-icons/md'
import Image from 'next/image'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { PharmaciesInterface } from './FilterPharmaciesModal'

interface PharmacyDetailsModalProps {
    pharmacyOpen: PharmaciesInterface | null,
    setPharmacyOpen: Dispatch<SetStateAction<PharmaciesInterface | null>>,
    setRejectOpen: Dispatch<SetStateAction<boolean>>,
    fetchPharmacies: () => Promise<void>
}

export default function PharmacyDetailsModal({
    pharmacyOpen,
    setPharmacyOpen,
    setRejectOpen,
    fetchPharmacies
}: PharmacyDetailsModalProps) {
    const [acceptLoading, setAcceptLoading] = useState<boolean>(false)

    async function acceptPharmacy(pharmacy: PharmaciesInterface) {
        try {
            setAcceptLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/accept-reject-pharmacy`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: 'accepted', ph_id: pharmacy.ph_id, email: pharmacy.users.email })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchPharmacies()
            setPharmacyOpen(null)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setAcceptLoading(false)
        }
    }

    if (!pharmacyOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => {
                setPharmacyOpen(null)
            }}
        >
            <div
                className="bg-white rounded-xl shadow-2xl max-h-[90vh] w-full max-w-3xl overflow-hidden flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>{pharmacyOpen.name}</h2>
                    <button
                        onClick={() => setPharmacyOpen(null)}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex flex-col md:flex-row items-center md:items-start overflow-y-auto">
                    <div className="p-6 shrink-0">
                        <div className="relative flex items-center justify-center border-2 border-gray-200 rounded-2xl overflow-hidden w-50 h-50 bg-gray-100">
                            {
                                pharmacyOpen.ph_avatar_id ?
                                    <Image
                                        src={`${process.env.NEXT_PUBLIC_UPLOAD_URL}/public-file/${pharmacyOpen.ph_avatar_id}`}
                                        alt={`${pharmacyOpen.name} profile picture`}
                                        fill
                                        sizes="200px"
                                        unoptimized
                                        className="object-cover"
                                    />
                                :
                                    <MdOutlineAddPhotoAlternate className="w-10 h-10 text-gray-400 shrink-0" />
                            }
                        </div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide text-center mt-1">Pharmacy Photo</p>
                    </div>

                    <div className="flex flex-col flex-1">
                        <div className="p-6 flex items-center gap-6 sm:gap-10">
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Longtitude</p>
                                <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                    {pharmacyOpen.longitude ? pharmacyOpen.longitude : '—'}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Latitude</p>
                                <span className="text-2xl font-bold text-gray-900 truncate mr-1">
                                    {pharmacyOpen.latitude ? pharmacyOpen.latitude : '—'}
                                </span>
                            </div>
                        </div>
                        <div className="h-px mx-6 bg-gray-200" />
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-10">
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Owner</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.users.first_name + ' ' + pharmacyOpen.users.last_name}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Phone</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.phone}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Region</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.region ? pharmacyOpen.region : '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">city</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.city ? pharmacyOpen.city : '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Email</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.users.email}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Inpe</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.inpe ? pharmacyOpen.inpe : '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Rc</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.rc ? pharmacyOpen.rc : '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Patente</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all">{pharmacyOpen.patente ? pharmacyOpen.patente : '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Created at</p>
                                <p className="text-sm font-semibold text-gray-900 text-wrap break-all"> {new Date(pharmacyOpen.created_at).toLocaleString()} </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-4">
                    {
                        pharmacyOpen.status === 'pending' ?
                            <>
                                <button
                                    onClick={() => { setRejectOpen(true) }}
                                    className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-red-700 font-bold bg-white hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                >
                                    Reject
                                    <FaX className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => acceptPharmacy(pharmacyOpen)}
                                    disabled={acceptLoading}
                                    className="flex items-center gap-2 px-4 py-2 text-white font-bold bg-(--tertiary) hover:opacity-80 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Accept
                                    {!acceptLoading ? <FaCheck className="w-4 h-4" /> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                                </button>
                            </>
                        :
                            <div className="flex items-center gap-2 px-2 py-2 text-(--tertiary) font-bold">
                                <FaCheck className="w-4 h-4" />
                                <p>Accepted</p>
                            </div>
                    }
                </div>
            </div>
        </div>
    )
}
