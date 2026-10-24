import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import { z } from "zod";
import prisma from "../prisma";

const namePattern = /^\p{L}+(?:[ -]\p{L}+)*$/u;
const phonePattern = /^\+?[0-9\s().-]+$/;

export default async function updateUser(req: AuthRequest, res: Response) {
  const uid = req.user?.id;
  if (!uid) {
    res.status(400).json({ message: "Unauthorized" });
    return;
  }
  const updateProfileSchema = z.object({
    first_name: z.string().min(1).max(50).optional(),
    last_name: z.string().min(1).max(50).optional(),
    city: z.string().min(1).max(50).optional(),
    region: z.string().min(1).max(50).optional(),
    phone: z.string().min(8).max(20).optional(),
  });
  const result = updateProfileSchema.parse(req.body);
  if (!result) {
    res.status(400).json({ message: "invalid data" });
    return;
  }
  if (
    typeof result.first_name !== "string" ||
    !namePattern.test(result.first_name) ||
    typeof result.last_name !== "string" ||
    !namePattern.test(result.last_name)
  ) {
    return res.status(401).json({ message: "invalid data" });
  }
  const { first_name, last_name, phone, city, region } = result;
  try {
    const updated = await prisma.users.update({
      where: { user_id: uid },
      data: {
        first_name,
        last_name,
        city,
        region,
        phone,
      },
    });
    if (!updated) {
      res.status(401).json({ message: "pharmacy not found" });
    }
    res.status(200).json({ message: "user profile updated succefuly" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
  }
}
