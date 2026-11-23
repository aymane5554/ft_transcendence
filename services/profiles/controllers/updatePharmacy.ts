import { type Response } from "express";
import { type EnhancedRequest } from "../middleware/PharmacyMiddleware";
import prisma from "../prisma";
import z, { ZodError } from "zod";
import { moroccoRegions } from "../regions";

const namePattern = /^\p{L}+(?:[ -]\p{L}+)*$/u;
const phonePattern = /^\d{10}$/;

export default async function updatePharmacy(
  req: EnhancedRequest,
  res: Response,
) {
  const p_id = req.pharmacy?.p_id;
  const updatedPharma = z.object({
    name: z.string().min(1).max(100).optional(),
    phone: z.string().min(10).max(10).optional(),
    city: z.string().min(1).max(50).optional(),
    region: z.string().min(1).max(50).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  });

  try {
    const result = updatedPharma.parse(req.body);
    if (!result) {
      return res.status(400).json({ message: "invalid data" });
    }
    if (
      typeof result.name !== "string" ||
      !namePattern.test(result.name) ||
      typeof result.city !== "string" ||
      typeof result.region !== "string" ||
      typeof result.longitude !== "number" ||
      typeof result.latitude !== "number" ||
      typeof result.phone !== "string" ||
      !phonePattern.test(result.phone)
    ) {
      return res.status(400).json({ message: "invalid body data" });
    }
    const cities = moroccoRegions.get(result.region);
    if (!cities) return res.status(400).json({ message: "invalid body data" });
    if (!cities.includes(result.city))
      return res.status(400).json({ message: "invalid body data" });
    const { name, phone, city, region, latitude, longitude } = result;
    const updated = await prisma.pharmacies.update({
      where: { ph_id: p_id },
      data: {
        name: name,
        phone: phone,
        city: city,
        region: region,
        latitude: latitude,
        longitude: longitude,
      },
    });
    if (!updated) {
      return res.status(404).json({ message: "cannot update profile" });
    }
    return res.status(200).json(updated);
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
