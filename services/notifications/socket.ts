import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { parse } from "cookie";
import { Server as httpServer } from "http";
import fs from "fs";

let pubkey = fs.readFileSync("/usr/keys/public-key.pem", "utf-8");
let io: Server | null = null;

interface payloadtype extends jwt.JwtPayload {
  user_id: string;
  role: string;
}

export function initSocket(s: httpServer) {
  io = new Server(s, {
    cors: {
      origin: "http://localhost:3000",
      credentials: true,
    },
  });
  io.use((socket, next) => {
    const c = parse(socket.handshake.headers.cookie ?? "");
    const token = c.access_token;
    if (!token) {
      return next(new Error("Unauthorized"));
    }
    try {
      const payload = jwt.verify(token, pubkey, {
        algorithms: ["RS256"],
      }) as payloadtype;
      const userId = payload.user_id;
      socket.data.user_id = userId;
      next();
    } catch {
      console.log("error: something went wrong");
      next(new Error("Unauthorized"));
    }
  });
  io?.on("connection", (socket) => {
    console.log(`user ${socket.data.user_id} connected`);
    socket.join(`user: ${socket.data.user_id}`);
  });
  return io;
}

export function getIO(): Server {
  if (!io)
    throw new Error("Socket io is not initialized call initSocket() first");
  return io;
}
