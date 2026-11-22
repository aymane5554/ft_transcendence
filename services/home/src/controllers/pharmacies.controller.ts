
import { createPharmacyForUser } from "../services/pharmacies.service";
import { type Response, type NextFunction } from "express";
import { type RequestAuth } from "../utils/types";
import { validatePharmacyInput } from "../validators/pharmacy.validator";

const STATUS = {
  ALREADY_EXISTS: [409, "You already have a pharmacy pending or accepted"],
  INVALID_AVATAR: [400, "Invalid pharmacy image."],
  NO_COORDINATES: [400, "Could not extract coordinates from Google Maps link"],
  BAD_COORDINATES: [400, "malformed Google maps link"],
  DUPLICATE: [409, "A pharmacy already exist with these values exist"],
  FORBIDDEN: [403, "only pharmacies can list pharmacies"],
  UNATHORIZED: [401, "missing user information"]
} as const;

export async function postPharmacy(req: RequestAuth, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.user_id;
    if (!userId) {
      const [status, message] = STATUS.UNATHORIZED;
      return res.status(status).json({ message });
    }

    if (req.user?.role !== 'pharmacy') {
      const [status, message] = STATUS.FORBIDDEN;
      return res.status(status).json({ message });
    }

    const { data, errors } = validatePharmacyInput(req.body);
    if (!data) {
    return res.status(400).json({ message: "Validation failed.", errors });
    }

    const result = await createPharmacyForUser(userId, data);

    if (!result.ok) {
      const [status, message] = STATUS[result.code];
      return res.status(status).json({ message, errors: result.errors });
    }

    res.status(201).json({
      message: "pharmacy listed successfully awaiting confirmation",
      pharmacy: result.data,
    });
  } catch (err) {
    next(err);
  }
}


