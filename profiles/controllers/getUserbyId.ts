import { type Request, type Response } from "express";
import prisma from "../prisma.ts";

export default async function getUserById(req: Request, res: Response) {
  const id = req.params.id as string;
  if (!id) {
    res.status(404).json({ message: "user not found" });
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
      },
    });
    if (!user) {
      res.status(404).json({ message: "user not found" });
      return;
    }
    res.status(200).json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
  }
}
