import { type Request, type Response } from "express";
import { type EnhancedRequest } from "../middleware/PharmacyMiddleware.ts";
import prisma from "../prisma.ts";
import z from "zod";

export default async function updatePharmacy(
  req: EnhancedRequest,
  res: Response,
) {
  const p_id = req.pharmacy?.p_id;
  const updatedPharma = z.object({
    name: z.string().min(1).max(100).optional(),
    phone_number: z.string().min(10).max(10).optional(),
    city: z.string().min(1).max(50).optional(),
    region: z.string().min(1).max(50).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  });
  const result = updatedPharma.parse(req.body);
  if (!result) {
    return res.status(401).json({ message: "invalid data" });
  }
  const { name, phone_number, city, region, latitude, longitude } = result;
  try {
    const updated = await prisma.pharmacies.update({
      where: { ph_id: p_id },
      data: {
        name: name,
        phone: phone_number,
        city: city,
        region: region,
        latitude: latitude,
        longitude: longitude,
      },
    });
    if (!updated) {
      return res.status(404).json({ message: "cannot update profile" });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "server error" });
  }
}
