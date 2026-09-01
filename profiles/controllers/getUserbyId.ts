import { type Request, type Response } from "express";
import prisma from "../prisma.ts";

export default async function getUserById(req: Request, res: Response) {
  const user_id = req.params.id as string;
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
    console.log(err);
    res.status(500).json({ error: "server error" });
  }
}
