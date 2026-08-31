import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";

export default async function getUser(req: AuthRequest, res: Response) {
  const user_id = req.user?.id;
  try {
    const user = await prisma.users.findUnique({ where: { user_id } });
    res.status(200).json({
      first_name: user?.first_name,
      last_name: user?.last_name,
      email: user?.email,
      phone_number: user?.phone,
      created_at: user?.created_at,
    });
  } catch (err) {
    res.status(500).json("server error");
    return;
  }
}
