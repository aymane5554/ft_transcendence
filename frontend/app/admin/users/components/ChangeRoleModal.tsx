'use client'

import { Dispatch, SetStateAction } from 'react'
import { set_toast } from '@/utils/toast'
import { poppins } from '@/tools/fonts'
import { UsersInterface } from './FilterUsersModal'

interface ChangeRoleModalProps {
    pendingUser: UsersInterface | null,
    setPendingUser: Dispatch<SetStateAction<UsersInterface | null>>,
    newRole: string,
    setNewRole: Dispatch<SetStateAction<string>>,
    tableLoading: boolean,
    setTableLoading: Dispatch<SetStateAction<boolean>>,
    fetchUsers: () => Promise<void>
}

export default function ChangeRoleModal({
    pendingUser,
    setPendingUser,
    newRole,
    setNewRole,
    tableLoading,
    setTableLoading,
    fetchUsers
}: ChangeRoleModalProps) {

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

    if (!pendingUser) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => { setPendingUser(null) }}
        >
            <div
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                onClick={(e) => { e.stopPropagation() }}
            >
                <h2 className={`text-lg font-extrabold ${poppins.className}`}>Change role for {pendingUser.first_name + ' ' + pendingUser.last_name} to {newRole}?</h2>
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
                    <button
                        onClick={() => updateRole(pendingUser)}
                        disabled={tableLoading}
                        className="rounded-xl bg-(--tertiary) hover:opacity-80 px-5 py-2 text-sm font-bold text-white disabled:opacity-60 cursor-pointer">
                        {tableLoading ? 'Saving...' : 'Change role'}
                    </button>
                </div>
            </div>
        </div>
    )
}
