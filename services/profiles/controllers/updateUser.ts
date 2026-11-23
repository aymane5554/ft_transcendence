import { type Request, type Response } from "express";
import { type AuthRequest } from "../middleware/AuthMiddleware";
import { z, ZodError } from "zod";
import prisma from "../prisma";
import { moroccoRegions } from "../regions";

const namePattern = /^\p{L}+(?:[ -]\p{L}+)*$/u;
const phonePattern = /^\d{10}$/;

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
    phone: z.string().min(10).max(10).optional(),
  });

  try {
    const result = updateProfileSchema.parse(req.body);
    if (!result) {
      res.status(400).json({ message: "invalid data" });
      return;
    }
    if (
      typeof result.phone !== "string" ||
      !phonePattern.test(result.phone) ||
      typeof result.city !== "string" ||
      typeof result.region !== "string" ||
      typeof result.first_name !== "string" ||
      !namePattern.test(result.first_name) ||
      typeof result.last_name !== "string" ||
      !namePattern.test(result.last_name)
    ) {
      return res.status(400).json({ message: "invalid data" });
    }
    const cites = moroccoRegions.get(result.region);
    if (!cites) return res.status(400).json({ message: "invalid data" });
    if (!cites.includes(result.city))
      return res.status(400).json({ message: "invalid data" });
    const { first_name, last_name, phone, city, region } = result;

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
      return;
    }

    res.status(200).json({ message: "user profile updated succefuly" });
  } catch (error) {
    console.log(error);
    if (error instanceof ZodError) {
      return res
        .status(400)
        .json({ message: "invalid data", errors: error.issues });
    }
    res.status(500).json({ message: "server error" });
  }
}
