import { type Request, type Response } from "express";
import { type EnhancedRequest } from "../middleware/PharmacyMiddleware.ts";
import prisma from "../prisma.ts";

export default function updatePharmacy(req: EnhancedRequest, res: Response) {
  const p_id = req.pharmacy?.p_id;
  
}
