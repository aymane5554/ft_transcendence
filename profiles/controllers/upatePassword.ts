import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";
import { z } from "zod";
import bcrypt from "bcrypt";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number")
  .regex(/[^A-Za-z0-9]/, "Password must contain a special character");

export default async function updatePassword(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  const { curr_password, new_password } = req.body;
  const result = passwordSchema.safeParse(new_password);
  if (!result.success) {
    return res.json({ error: result.error.issues }).status(400);
  }
  try {
    const user = await prisma.users.findUnique({ where: { user_id: id } });
    if (!user) {
      return res.status(404).json({ error: "user doesnt exist" });
    }
    if (!user.password) {
      return res
        .json({
          error: "you signed in with google you cant change your password",
        })
        .status(403);
    }
    const has_correct_password = await bcrypt.compare(
      curr_password,
      user.password,
    );
    if (!has_correct_password) {
      return res.json({ message: "password mismatch" }).status(401);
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
