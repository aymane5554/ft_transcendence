"server-only";
import { io } from "socket.io-client";

export const socket = io(
  process.env.NEXT_PUBLIC_NOTIF_URL ?? "http://localhost:4040",
  {
    autoConnect: false,
    withCredentials: true,
  },
);
