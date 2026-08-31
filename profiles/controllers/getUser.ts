import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";

export default async function getUser(req: AuthRequest, res: Response) {
  const user_id = req.user?.id;
  try {
    const user = await prisma.users.findUnique({
      where: { user_id },
      select: {
        first_name: true,
        last_name: true,
        email: true,
        phone: true,
        created_at: true,
      },
    });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json("server error");
    return;
  }
}
