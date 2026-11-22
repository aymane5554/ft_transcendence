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

async function blacklist_token(token: string, exp: number) {
  try {
    await prisma.blacklisted_tokens.upsert({
      where: {
        token,
      },
      update: {
        expires_at: new Date(exp * 1000),
      },
      create: {
        token,
        expires_at: new Date(exp * 1000),
      },
    });
    await redisClient.set(`blacklist:${token}`, "1", { EX: 60 * 60 * 24 });
  } catch (error) {
    console.log("failed to add token to black list", error);
  }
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
    const tokenPayload = jwt.verify(token, pubkey, {
      algorithms: ["RS256"],
    }) as payloadtype;

    const u_id = tokenPayload.user_id;

    if (
      !u_id ||
      !tokenPayload.role ||
      !tokenPayload.purpose ||
      !tokenPayload.exp ||
      !tokenPayload.iat
    ) {
      return res.status(400).json({ message: "invalid token" });
    }

    if (tokenPayload.purpose !== "access")
      return res.status(403).json({ message: "forbidden" });

    let key_exists = false;
    let changed_at_date: Date | null = null;

    try {
      key_exists = (await redisClient.exists(`blacklist:${token}`)) === 1;
      const changed_at = await redisClient.get(
        `change_role:${tokenPayload.user_id}`,
      );
      if (changed_at !== null) changed_at_date = new Date(changed_at);
    } catch {
      key_exists = !!(await prisma.blacklisted_tokens.findUnique({
        where: { token },
      }));

      const user = await prisma.users.findUnique({
        where: { user_id: u_id },
        select: { change_role: true },
      });

      if (!user) {
        await blacklist_token(token, tokenPayload.exp);
        return res.status(401).json({ message: "Unauthorized" });
      }

      changed_at_date = user.change_role;
    }

    if (changed_at_date) {
      const changed_at_insec = Math.floor(changed_at_date.getTime() / 1000);
      if (changed_at_insec > tokenPayload.iat) {
        await blacklist_token(token, tokenPayload.exp);
        return res.status(401).json({ message: " you are unauthorized" });
      }
    }

    if (key_exists)
      return res.status(401).json({ message: "you are unauthorized" });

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
