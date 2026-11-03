import { io } from 'socket.io-client'

export const socket = io({
    path: `${process.env.NEXT_PUBLIC_ADMIN_BACKEND_URL}/socket.io`,
    autoConnect: false,
    withCredentials: true,
})