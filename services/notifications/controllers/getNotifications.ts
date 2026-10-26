import { type AuthRequest } from "../middleware/AuthMiddleware";
import { type Response } from "express";
import prisma from "../prisma";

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
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: 21,
      ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });
    const hasMore = notif.length > 20;
    const results = hasMore ? notif.slice(0, 20) : notif;
    res.status(200).json({
      notif: results,
      nextCursor: hasMore ? results[results.length - 1].id : null,
    });
  } catch(err: any) {
    res.status(500).json({ message: "server error" });
  }
}
