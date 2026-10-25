import { type AuthRequest } from "../middleware/AuthMiddleware";
import { type Response } from "express";
import prisma from "../prisma";
import { getIO } from "../socket";

export default async function BroadcastNotif(req: AuthRequest, res: Response) {
  const { prId, message } = req.body;
  const internalHeader = req.header("x-internal-secret");
  const role = req.user?.role;
  const u_id = req.user?.id;
  if (!internalHeader || internalHeader !== process.env.INTERNAL_SECRET_NOTIF) {
    return res.status(401).json({ message: "invalid or missing header" });
  }
  if (
    !prId ||
    typeof message !== "string" ||
    message.length > 300 ||
    message.trim().length === 0
  )
    return res
      .status(400)
      .json({ message: "invalid prId or notification message" });
  if (!u_id || !role) return res.status(401).json({ message: "Unauthorized" });
  if (role != "pharmacy") {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const pharmacy = await prisma.pharmacies.findUnique({
      where: {
        user_id: u_id,
      },
      select: {
        ph_id: true,
      },
    });
    if (!pharmacy)
      return res.status(404).json({ message: "pharmacy not found" });
    const pharmacy_ownership = await prisma.listed_products.findFirst({
      where: { id: prId, ph_id: pharmacy.ph_id },
      select: {
        id: true,
      },
    });
    if (!pharmacy_ownership)
      return res
        .status(403)
        .json({ message: "this product is not available on your pharmacy" });
    const subs = await prisma.product_watchers.findMany({
      where: { lpr_id: prId },
    });
    if (subs.length == 0) return res.sendStatus(204);
    const created = await prisma.notifications.createManyAndReturn({
      data: subs.map((sub) => ({
        user_id: sub.user_id,
        message: message.trim(),
        lpr_id: prId,
      })),
    });
    const io = getIO();
    for (const n of created) {
      io.to(`user: ${n.user_id}`).emit("notification", {
        id: n.id,
        message: message.trim(),
        lpr_id: n.lpr_id,
      });
    }
    res.status(200).json({ message: "success" });
  } catch {
    return res.status(500).json({ message: "server error" });
  }
}
