import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { type Response } from "express";
import prisma from "../prisma.ts";

export default async function getNotifications(
  req: AuthRequest,
  res: Response,
) {
  const userId = req.user?.id;
  const cursor = req.query.cursor as string | undefined;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const notif = await prisma.notifications.findMany({
      where: { user_id: userId },
      orderBy: { created_at: "desc" },
      take: 20,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });
    res.status(200).json({
      notif,
      nextCursor: notif.length === 20 ? notif[notif.length - 1].id : null,
    });
  } catch {
    res.status(500).json({ message: "server error" });
  }
}
