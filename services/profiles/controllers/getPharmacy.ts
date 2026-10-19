import { type Request, type Response } from "express";
import { type EnhancedRequest } from "../middleware/PharmacyMiddleware";
import prisma from "../prisma";

export default async function getPharmacy(req: EnhancedRequest, res: Response) {
  const id = req.pharmacy?.p_id;
  try {
    const pharmacy = await prisma.pharmacies.findUnique({
      where: { ph_id: id },
      select: {
        ph_id: true,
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
            first_name: true,
            last_name: true,
          },
        },
      },
    });
    if (!pharmacy) {
      return res.status(404).json({ message: "pharmacy not found" });
    }
    res.status(200).json(pharmacy);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "server error" });
    return;
  }
}
