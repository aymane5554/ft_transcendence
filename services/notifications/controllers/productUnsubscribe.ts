import { type AuthRequest } from "../middleware/AuthMiddleware";
import { type Response } from "express";
import prisma from "../prisma";
import z from "zod";

const uuid_schema = z.uuid();

export default async function UnsubscribeUser(req: AuthRequest, res: Response) {
  const { prId } = req.params;
  const id = req.user?.id;

  if (!id || !prId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const result = uuid_schema.safeParse(prId);
  if (typeof prId !== "string" || !result.success) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  try {
    await prisma.product_watchers.deleteMany({
      where: { user_id: id, lpr_id: prId },
    });
    res.status(200).json({ watching: false });
  } catch {
    res.status(500).json({ message: "server error" });
  }
}
