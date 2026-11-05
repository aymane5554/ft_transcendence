import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import prisma from "../prisma";

export default async function enable2fa(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: id },
      select: {
        enable_2fa: true,
        role: true,
      },
    });
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    if (user.role === "admin" || user.role === "superadmin")
      return res
        .status(403)
        .json({ message: "admin or superadmin cant toggle 2fa" });
    const toggled = await prisma.users.update({
      where: { user_id: id },
      data: { enable_2fa: !user.enable_2fa },
    });
    if (!toggled) {
      return res.status(401).json({ message: "2fa error" });
    }
    res.status(200).json({
      enable_2fa: toggled.enable_2fa,
      role: user.role,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
  }
}
