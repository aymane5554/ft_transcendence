import { type Request, type Response } from "express";
import prisma from "../prisma";
import z from "zod";

const uuidSchema = z.uuid();

export default async function getPharmacyById(req: Request, res: Response) {
  const id = req.params.id as string;
  if (!id) {
    return res.status(400).json({ message: "invalid path param" });
  }
  const result = uuidSchema.safeParse(id);
  if (!result.success) {
    return res.status(400).json({ message: "invalid uuid format" });
  }
  try {
    const pharmacy = await prisma.pharmacies.findUnique({
      where: { ph_id: id },
      select: {
        name: true,
        latitude: true,
        longitude: true,
        phone: true,
        city: true,
        region: true,
        created_at: true,
        ph_avatar_id: true,
        users: {
          select: {
            user_id: true,
            first_name: true,
            last_name: true,
          },
        },
      },
    });
    if (!pharmacy) {
      res.status(404).json({ message: "pharmacy not found" });
      return;
    }
    res.status(200).json(pharmacy);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
    return;
  }
}
