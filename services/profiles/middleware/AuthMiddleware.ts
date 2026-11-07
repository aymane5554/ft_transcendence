import { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import jwt from "jsonwebtoken";
import prisma from "../prisma";
import { redisClient } from "../redis";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role?: string;
  };
}

interface payloadtype extends jwt.JwtPayload {
  user_id: string;
  purpose: string;
  role: string;
}
export default async function AuthMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const pubkey_path = process.env.PUBLIC_KEY_EXPRESS;
  if (!pubkey_path) return res.status(500).json({ message: "no public key" });
  const pubkey = fs.readFileSync(pubkey_path, "utf-8");
  const token = req.cookies.access_token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const key_exists = await redisClient.exists(`blacklist:${token}`);

    if (key_exists) return res.status(401).json({ message: "invalid token" });
  } catch {
    const blacklisted = await prisma.blacklisted_tokens.findUnique({
      where: { token },
    });
    if (blacklisted) return res.status(401).json({ message: "invalid token" });
  }

  try {
    const tokenPayload = jwt.verify(token, pubkey, {
      algorithms: ["RS256"],
    }) as payloadtype;

    const u_id = tokenPayload.user_id;

    if (!u_id || !tokenPayload.role || !tokenPayload.purpose) {
      return res.status(400).json({ message: "invalid token" });
    }
    if (tokenPayload.purpose !== "access")
      return res.status(403).json({ message: "forbidden" });
    req.user = {
      id: u_id,
      role: tokenPayload.role,
    };
    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ error: "expired or invalid token" });
  }
}
