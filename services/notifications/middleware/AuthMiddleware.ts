import { type Request, type Response, type NextFunction } from "express";
import { validate_token } from "./ValidateToken";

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
  const token = req.cookies.access_token;
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  try {
    const result = await validate_token(token);
    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }
    req.user = { id: result.payload.user_id, role: result.payload.role };
    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ error: "expired or invalid token" });
  }
}
