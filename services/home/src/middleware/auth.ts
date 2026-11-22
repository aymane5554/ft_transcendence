import fs from "node:fs";
import  { type NextFunction, type Request, type Response } from "express";
import { redis } from "../config/redis";
import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma";
import {type JwtUser, type RequestAuth } from "../utils/types";


const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");

async function addToBlacklist(token: string, exp: number) {
  try {
    await prisma.blacklisted_tokens.upsert({
      where: { token },
      update: {},
      create: { token, expires_at: new Date(exp * 1000) },
    });
  } catch (err: any) {
    console.log("[failed to add to blacklist in prisma]: " + err.message);
  }

  try {
    await redis.set(`blacklist:${token}`, 1, "EXAT", exp);
  } catch (err: any) {
    console.log("[failed to add to blacklist in redis]: " + err.message);
  }
}

export async function authMiddleware(req: RequestAuth, _res: Response, next: NextFunction) {
  req.user = null;

  try {
    const token = req.cookies?.access_token;
    if (!token) return next();

    const payload = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
    }) as JwtUser;

    if (payload.purpose !== "access") return next();

    let blacklisted = false;
    let roleChangedAt: Date | null = null;

    try {
      blacklisted = (await redis.exists(`blacklist:${token}`)) === 1;

      const changedAt = await redis.get(`change_role:${payload.user_id}`);
      if (changedAt !== null) roleChangedAt = new Date(changedAt);
    } catch (err: any) {
      console.log("[redis failed in auth, falling back to prisma]:", err.message);

      blacklisted = !!(await prisma.blacklisted_tokens.findUnique({
        where: { token },
      }));

      const user = await prisma.users.findUnique({
        where: { user_id: payload.user_id },
        select: { change_role: true },
      });
      roleChangedAt = user?.change_role ?? null;
    }

    if (blacklisted) return next();

    if (roleChangedAt) {
      if (isNaN(roleChangedAt.getTime())) return next();

      const changedAtSec = Math.floor(roleChangedAt.getTime() / 1000);

      if (payload.iat < changedAtSec) {
    
        await addToBlacklist(token, payload.exp);
        return next();
      }
    }
    req.user = payload;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export function requireAuth(req: RequestAuth, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  next();
}