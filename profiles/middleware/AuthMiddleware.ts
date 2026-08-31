import { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  user?: {
    id: string;
  };
}

export default function AuthMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const pubkey = fs.readFileSync("./keys/public.pem", "utf-8");
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    res.status(401).json({ error: "invalid request" });
    return;
  }
  const [schema, token] = authHeader.split(" ");
  if (schema != "Bearer" || !token) {
    res.status(401).json({ error: "invalid request" });
    return;
  }
  try {
    const tokenPayload = jwt.verify(token, pubkey, {
      algorithms: ["RS256"],
    });
    req.user = {
      id: tokenPayload.sub as string,
    };
    next();
  } catch (err) {
    res.status(401).json({ error: "expired or invalid token" });
  }
}
