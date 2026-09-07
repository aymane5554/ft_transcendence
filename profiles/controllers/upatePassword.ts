import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";
import bcrypt from "bcrypt";

export default async function updatePassword(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  const { curr_password, new_password } = req.body;
  try {
    const user = await prisma.users.findUnique({ where: { user_id: id } });
    if (!user) {
      return res.status(404).json({ error: "user doesnt exist" });
    }
    if (!user.password) {
      return res.json({ error: "password is empty" }).status(403);
    }
    const has_correct_password = await bcrypt.compare(
      curr_password,
      user.password,
    );
    if (!has_correct_password) {
      return res
        .json({ message: "current password is not correct" })
        .status(401);
    }
    const hashedPassword = await bcrypt.hash(new_password, 10);
    const updatedUser = await prisma.users.update({
      where: { user_id: id },
      data: {
        password: hashedPassword,
      },
    });
    res.json({ message: "password changed!" }).status(201);
  } catch (error) {
    console.log(error);
    res.json({ error: "server error" }).status(500);
  }
}
