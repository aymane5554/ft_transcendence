import { Server } from "socket.io";
import { parseCookie } from "cookie";
import { Server as httpServer } from "http";
import { validate_token } from "./middleware/ValidateToken";

let io: Server | null = null;

export function initSocket(s: httpServer) {
  io = new Server(s, {
    cors: {
      origin: process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL,
      credentials: true,
    },
  });
  io.use(async (socket, next) => {
    const c = parseCookie(socket.handshake.headers.cookie ?? "");
    const token = c.access_token;
    if (!token) {
      return next(new Error("Unauthorized"));
    }
    try {
      const result = await validate_token(token);
      if (!result.ok) {
        console.error("Socket auth rejected:", result.status, result.message);
        return next(new Error("Unauthorized"));
      }
      socket.data.user_id = result.payload.user_id;
      socket.data.role = result.payload.role;
      socket.data.expiresAt = result.payload.exp;
      next();
    } catch (err) {
      console.error("Socket authentication failed:", err);
      next(new Error("Unauthorized"));
    }
  });
  io?.on("connection", (socket) => {
    socket.join(`user: ${socket.data.user_id}`);
    const expiresAt = socket.data.expiresAt as number;
    const delay = expiresAt * 1000 - Date.now();

    let timer: ReturnType<typeof setTimeout> | undefined;

    if (delay <= 0) {
      socket.disconnect(true);
    } else {
      timer = setTimeout(() => {
        socket.disconnect(true);
      }, delay);
    }

    socket.on("disconnect", () => {
      clearTimeout(timer);
    });
  });
  return io;
}

export function getIO(): Server {
  if (!io)
    throw new Error("Socket io is not initialized call initSocket() first");
  return io;
}
