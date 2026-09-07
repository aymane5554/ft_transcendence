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
      return res.json({ error: "user not found" }).status(404);
    }
    const toggled = await prisma.users.update({
      where: { user_id: id },
      data: { enable_2fa: !user.enable_2fa },
    });
    if (!toggled) {
      return res.json({ error: "2fa error" }).status(401);
    }
    res
      .json({
        enable_2fa: toggled.enable_2fa,
      })
      .status(200);
  } catch (err) {
    console.log(err);
    res.json({ error: "server error" }).status(500);
  }
}
