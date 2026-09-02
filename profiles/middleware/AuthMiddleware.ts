import { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import jwt from "jsonwebtoken";
import prisma from "../prisma.ts";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role?: string;
  };
}

export default async function AuthMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const pubkey = fs.readFileSync("./keys/public.pem", "utf-8");
  const token = req.cookies.access_token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const tokenPayload = jwt.verify(token, pubkey, {
      algorithms: ["RS256"],
    });
    if (typeof tokenPayload === "string") {
      return res.status(401).json({ message: "Invalid token" });
    }
    const u_id = tokenPayload.sub as string;
    //TODO CHECK IF USER EXIST IN DB, AND W10 CHECK IF THE TOKE IS IN BLACKLISTED TABLE
    const user = await prisma.users.findUnique({
      where: { user_id: u_id },
      select: {
        role: true,
      },
    });
    if (!tokenPayload.exp) {
      return res.status(401).json({ message: "Invalid token" });
    }
    //still need to add the token to the blacklist table
    if (!user) {
      const insert = await prisma.blacklisted_tokens.create({
        data: { token: token, expires_at: new Date(tokenPayload.exp * 1000) },
      });
      res.json({ message: "user do not exist" });
      return;
    }
    req.user = {
      id: u_id,
      role: user.role as string,
    };
    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ error: "expired or invalid token" });
  }
}
