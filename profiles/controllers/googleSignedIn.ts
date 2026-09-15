import { type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware.ts";
import prisma from "../prisma.ts";

export default async function checkForGoogle(req: AuthRequest, res: Response) {
  const id = req.user?.id;
  try {
    const user = await prisma.users.findUnique({
      where: { user_id: id },
      select: { password: true },
    });
    if (!user) {
      return res.status(404).json({ error: "user not found" });
    }
    if (!user.password) {
      return res.status(200).json({
        googleAuth: true,
        message: "user is registered with google",
      });
    } else {
      return res.status(200).json({
        googleAuth: false,
        message: "user is not registered with google",
      });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "server error" });
  }
}
