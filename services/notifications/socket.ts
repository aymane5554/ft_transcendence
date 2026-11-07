import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import { Server as httpServer } from "http";
import fs from "fs";
import prisma from "./prisma";
import { redisClient } from "./redis";

let io: Server | null = null;

interface payloadtype extends jwt.JwtPayload {
  user_id: string;
  purpose: string;
  role: string;
}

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
      const redis_check = await redisClient.exists(`blacklist:${token}`);
      if (redis_check) return next(new Error("Invalid token"));
    } catch {
      const db_check = await prisma.blacklisted_tokens.findUnique({
        where: { token },
      });
      if (db_check) return next(new Error("Invalid token"));
    }

    try {
      const pubkey_path = process.env.PUBLIC_KEY_EXPRESS;
      if (!pubkey_path) return next(new Error("public key not found"));
      const pubkey = fs.readFileSync(pubkey_path, "utf-8");
      const payload = jwt.verify(token, pubkey, {
        algorithms: ["RS256"],
      }) as payloadtype;

      if (!payload.user_id || payload.purpose !== "access" || !payload.exp) {
        return next(new Error("Invalid token"));
      }

      socket.data.user_id = payload.user_id;
      socket.data.expiresAt = payload.exp;
      next();
    } catch (error) {
      console.error("Socket authentication failed:", error);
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
