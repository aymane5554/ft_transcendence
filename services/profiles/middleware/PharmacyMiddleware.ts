import { type Request, type Response, type NextFunction } from "express";
import { type AuthRequest } from "./AuthMiddleware";
import prisma from "../prisma";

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
      res.status(401).json({ message: "you dont have a pharmacy yet" });
      return;
    }
    if (Pharmacy.status == "rejected") {
      return res.status(403).json({
        message: "your pharmacy has been rejected",
      });
    }
    if (Pharmacy.status == "pending") {
      return res.status(403).json({
        message: "waiting for your pharmacy to be accepted",
      });
    }
    req.pharmacy = {
      p_id: Pharmacy.ph_id,
    };
    next();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
  }
}
