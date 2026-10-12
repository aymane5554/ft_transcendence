import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { parse } from "cookie";
import { Server as httpServer } from "http";
import fs from "fs";

let pubkey = fs.readFileSync("/usr/keys/public-key.pem", "utf-8");
let io: Server | null = null;

export function initSocket(s: httpServer) {
  io = new Server(s);
  io.use((socket, next) => {
    const c = parse(socket.handshake.headers.cookie ?? "");
    const token = c.access_token;
    if (!token) {
      return next(new Error("Unauthorized"));
    }
    try {
      const payload = jwt.verify(token, pubkey, {
        algorithms: ["RS256"],
      });
      if (typeof payload === "string") {
        return next(new Error("Unauthorized"));
      }
      const userId = payload.sub as string;
      socket.data.user_id = userId;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });
  io?.on("connection", (socket) => {
    socket.join(`user: ${socket.data.user_id}`);
  });
  return io;
}

export function getIO(): Server {
  if (!io)
    throw new Error("Socket io is not initialized call initSocket() first");
  return io;
}
