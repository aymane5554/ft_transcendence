import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import { EnhancedRequest } from "../middleware/PharmacyMiddleware";

export default function isUserLoggedin(req: AuthRequest, res: Response) {
  return res.status(200).json({ message: "user is logged in" });
}

export function isPharmacy(req: EnhancedRequest, res: Response) {
  return res.status(200).json({ message: "success" });
}
