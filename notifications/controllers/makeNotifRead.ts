import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { type Response } from "express";
import prisma from "../prisma.ts";

export default async function markAsRead(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    await prisma.notifications.updateMany({
      where: { user_id: userId, is_read: false },
      data: { is_read: true },
    });
    res.status(204).json({ message: "notification all read" });
  } catch {
    res.status(500).json({ message: "server error" });
  }
}
