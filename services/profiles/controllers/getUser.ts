import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import prisma from "../prisma";

export default async function getUser(req: AuthRequest, res: Response) {
  const id = req.user?.id;

  if (!id) {
    res.status(401).json({ message: "unauthorized" });
    return;
  }
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: id },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone: true,
        city: true,
        region: true,
        created_at: true,
        enable_2fa: true,
        role: true,
        avatar_id: true,
      },
    });
    if (!user) {
      res.status(401).json({ message: "unauthorized" });
      return;
    }
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: "server error" });
    return;
  }
}
