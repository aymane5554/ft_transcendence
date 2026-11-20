import fs from "node:fs";
import  { type NextFunction, type Request, type Response } from "express";
import { redis } from "../config/redis";
import jwt from "jsonwebtoken";
import { prisma } from "../../lib/prisma";
import {type JwtUser, type RequestAuth } from "../utils/types";


const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");

export async function authMiddleware(req: RequestAuth, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies.access_token;
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
    }) as JwtUser;

    if (payload.purpose !== "access") {
      req.user = null;
      return next();
    }
    let blacklisted = false;
    try {
      const exists = await redis.exists(`blacklist:${token}`);
      blacklisted = exists === 1;
    } catch {
      const result = await prisma.blacklisted_tokens.findFirst({
        where: { token },
      });

      blacklisted = result !== null;
    }

    if (blacklisted) {
      req.user = null;
      return next();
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