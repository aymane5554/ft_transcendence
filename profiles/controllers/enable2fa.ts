import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";

export default async function enable2fa(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: id },
      select: {
        enable_2fa: true,
      },
    });
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    const toggled = await prisma.users.update({
      where: { user_id: id },
      data: { enable_2fa: !user.enable_2fa },
    });
    if (!toggled) {
      return res.status(401).json({ message: "2fa error" });
    }
    res.status(200).json({
      enable_2fa: toggled.enable_2fa,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
  }
}
