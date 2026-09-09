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
      return res.json({ error: "user not found" }).status(404);
    }
    if (!user.password) {
      return res
        .json({
          googleAuth: true,
          message: "user is registered with google",
        })
        .status(200);
    } else {
      return res
        .json({
          googleAuth: false,
          message: "user is not registered with google",
        })
        .status(200);
    }
  } catch (error) {
    console.log(error);
    res.json({ error: "server error" }).status(500);
  }
}
