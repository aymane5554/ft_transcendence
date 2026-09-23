import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { type Response } from "express";
import prisma from "../prisma.ts";

export default async function SubscribtionState(
  req: AuthRequest,
  res: Response,
) {
  const { prId } = req.params;
  const id = req.user?.id;

  if (!id) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (typeof prId !== "string") {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  try {
    const state = await prisma.product_watchers.findUnique({
      where: { user_id_lpr_id: { user_id: id, lpr_id: prId } },
    });
    res.status(201).json({ watching: !!state });
  } catch {
    res.status(500).json({ message: "server error" });
  }
}
