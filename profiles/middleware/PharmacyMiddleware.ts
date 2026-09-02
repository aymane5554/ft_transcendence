import { type Request, type Response, type NextFunction } from "express";
import { type AuthRequest } from "./AuthMiddleware.ts";
import prisma from "../prisma.ts";

export interface EnhancedRequest extends AuthRequest {
  pharmacy?: {
    p_id: string;
  };
}

export default async function PharmacyMiddleware(
  req: EnhancedRequest,
  res: Response,
  next: NextFunction,
) {
  const id = req.user?.id;
  const role = req.user?.role;
  try {
    if (role != "pharmacy") {
      res.json({ message: "UnAuthorized" }).status(403);
      return;
    }
    const Pharmacy = await prisma.pharmacies.findUnique({
      where: { user_id: id },
    });
    if (!Pharmacy) {
      res.status(401).json({ error: "you dont have a pharmacy yet" });
      return;
    }
    req.pharmacy = {
      p_id: Pharmacy.ph_id as string,
    };
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "server error" });
  }
}
