import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";

export default function isUserLoggedin(req: AuthRequest, res: Response) {
  return res.status(200).json({ message: "user is logged in" });
}
