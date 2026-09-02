import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import { z } from "zod";
import prisma from "../prisma.ts";

export default async function updateUser(req: AuthRequest, res: Response) {
  const uid = req.user?.id as string;
  const updateProfileSchema = z.object({
    first_name: z.string().min(1).max(50).optional(),
    last_name: z.string().min(1).max(50).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(8).max(20).optional(),
  });
  const result = updateProfileSchema.parse(req.body);
  if (!result) {
    res.status(400).json({ message: "invalid data" });
    return;
  }
  const { first_name, last_name, email, phone } = result;
  try {
    const updated = await prisma.users.update({
      where: { user_id: uid },
      data: {
        first_name,
        last_name,
        phone,
      },
    });
  } catch (err) {}
}
