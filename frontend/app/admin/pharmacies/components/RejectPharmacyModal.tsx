'use client'

import { Dispatch, SetStateAction, useState } from 'react'
import { FaCircleNotch } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { IoSend } from 'react-icons/io5'
import { poppins } from '@/tools/fonts'
import { set_toast } from '@/utils/toast'
import { PharmaciesInterface } from './FilterPharmaciesModal'

interface RejectPharmacyModalProps {
    rejectOpen: boolean,
    setRejectOpen: Dispatch<SetStateAction<boolean>>,
    pharmacyOpen: PharmaciesInterface | null,
    setPharmacyOpen: Dispatch<SetStateAction<PharmaciesInterface | null>>,
    fetchPharmacies: () => Promise<void>
}

export default function RejectPharmacyModal({
    rejectOpen,
    setRejectOpen,
    pharmacyOpen,
    setPharmacyOpen,
    fetchPharmacies
}: RejectPharmacyModalProps) {
    const [rejectMessage, setRejectMessage] = useState<string>('')
    const [sendMessageLoading, setSendMessageLoading] = useState<boolean>(false)

    async function rejectPharmacy(message: string, pharmacy: PharmaciesInterface | null) {
        try {
            setSendMessageLoading(true)
            const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/admin/accept-reject-pharmacy`, {
                method: 'PATCH',
                headers: { 'content-type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ status: 'rejected', ph_id: pharmacy?.ph_id, email: pharmacy?.users.email, message })
            })
            const data = await response.json()
            if (!response.ok) {
                set_toast(data.message ?? "Something went wrong", 0)
                return
            }
            set_toast(data.message, 1)
            await fetchPharmacies()
            setRejectOpen(false)
            setPharmacyOpen(null)
        } catch {
            set_toast('Something went wrong', 0)
        } finally {
            setSendMessageLoading(false)
            setRejectMessage('')
        }
    }

    if (!rejectOpen) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-sm"
            onClick={() => { setRejectOpen(false); setRejectMessage('') }}
        >
            <div
                className="bg-white rounded-xl shadow-2xl max-h-[90vh] w-full max-w-lg overflow-hidden flex flex-col"
                onClick={(e) => { e.stopPropagation() }}
            >
                <div className="px-6 py-3 border-b border-gray-200 flex justify-between items-center bg-gray-50 ">
                    <h2 className={`text-lg font-bold text-gray-800 ${poppins.className}`}>Rejection message</h2>
                    <button
                        onClick={() => {
                            setRejectOpen(false)
                            setRejectMessage('')
                        }}
                        className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                    >
                        <FaX className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-4 overflow-y-auto">
                    <p className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Reject reason (this message will be sent via email)</p>
                    <textarea
                        value={rejectMessage}
                        onChange={(e) => setRejectMessage(e.target.value)}
                        placeholder="Explain why this pharmacy is being rejected..."
                        rows={10}
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white outline-none focus:border-gray-600 focus:ring-1 focus:ring-gray-500 resize-none"
                    />
                </div>
                <div className="px-6 py-2 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
                    <button
                        disabled={!rejectMessage.trim() ? true : false}
                        onClick={() => { rejectPharmacy(rejectMessage, pharmacyOpen) }}
                        className="flex items-center gap-2 px-5 py-2 text-l text-white font-bold bg-green-700 hover:bg-green-600 rounded-lg transition-colors cursor-pointer"
                    >
                        Send
                        {!sendMessageLoading ? <IoSend className="w-4 h-4" /> : <FaCircleNotch className="animate-spin text-white w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    )
}
