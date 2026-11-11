import { io } from "socket.io-client";

export const socket = io(process.env.NEXT_PUBLIC_NOTIF_URL, {
  path: "/socket.io",
  autoConnect: false,
  withCredentials: true,
});
