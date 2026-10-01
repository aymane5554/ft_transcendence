import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { type Response } from "express";
import prisma from "../prisma.ts";
import { getIO } from "../socket.ts";

export default async function BroadcastNotif(req: AuthRequest, res: Response) {
  const { prId, message } = req.body;
  const role = req.user?.role;
  if (!role) return res.status(401).json({ message: "Unauthorized" });
  if (role != "pharmacy") {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const subs = await prisma.product_watchers.findMany({
      where: { lpr_id: prId },
    });
    if (subs.length == 0) return res.sendStatus(204);
    await prisma.notifications.createMany({
      data: subs.map((sub) => ({
        user_id: sub.user_id,
        message,
        lpr_id: prId,
      })),
    });
    const created = await prisma.notifications.findMany({
      where: { lpr_id: prId, message },
      orderBy: { created_at: "desc" },
      take: subs.length,
    });
    const io = getIO();
    for (const n of created) {
      io.to(`user:${n.user_id}`).emit("notification", {
        id: n.id,
        message: message,
        lpr_id: n.lpr_id,
      });
    }
    res.sendStatus(204);
  } catch {
    return res.status(500).json({ message: "server error" });
  }
}
