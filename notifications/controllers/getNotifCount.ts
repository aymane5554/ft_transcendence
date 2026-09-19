import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { type Response } from "express";
import prisma from "../prisma.ts";

export default async function getNotifCount(req: AuthRequest, res: Response) {
  const userId = req.user?.id;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const count = await prisma.notifications.count({
      where: { user_id: userId, is_read: false },
    });
    res.json({ count: count });
  } catch {
    res.status(500).json({ message: "server error" });
  }
}
