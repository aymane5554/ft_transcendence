import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import prisma from "../prisma";
import { z } from "zod";
import bcrypt from "bcrypt";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[0-9]/, "Password must contain a number")
  .regex(/[^A-Za-z0-9\s]/, "Password must contain a special character");

export default async function updatePassword(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  const { curr_password, new_password } = req.body;
  const result = passwordSchema.safeParse(new_password);
  if (!result.success) {
    return res.status(400).json({ message: result.error.issues[0].message });
  }
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: id },
      select: {
        password: true,
      },
    });
    if (!user) {
      return res.status(404).json({ message: "user doesnt exist" });
    }
    
    if (user.password) {
      const check  = passwordSchema.safeParse(curr_password);
      if (!check.success)
        return res.status(400).json({ message: check.error.issues[0].message });
      const passwdMatch = await bcrypt.compare(curr_password, user.password);
      if (!passwdMatch) {
        return res
          .status(403)
          .json({ message: "your current password is incorrect" });
      }
    }
    
    const hashedPassword = await bcrypt.hash(new_password, 10);
    const updatedUser = await prisma.users.update({
      where: { user_id: id },
      data: {
        password: hashedPassword,
      },
    });
    res.status(201).json({ message: "password changed!" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error" });
  }
}
