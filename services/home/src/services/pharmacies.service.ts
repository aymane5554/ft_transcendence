import { Prisma, type pharmacies as Pharmacy } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { resolveCoordinates } from "./geo.service.js";
import { notifyAnalytics } from "./analytics.service.js";
import { isValidCoordinates } from "../utils/coordinates.js";
import type { PharmacyInput } from "../validators/pharmacy.validator.js";

type Result<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: "ALREADY_EXISTS" | "INVALID_AVATAR" | "NO_COORDINATES" | "BAD_COORDINATES" | "DUPLICATE";
      errors?: Record<string, string>;
    };

export async function createPharmacyForUser(
  userId: string,
  input: PharmacyInput,
): Promise<Result<Pharmacy>> {
  const existing = await prisma.pharmacies.findUnique({ where: {user_id: userId } });
  if (existing) return { ok: false, code: "ALREADY_EXISTS" };

  if (input.ph_avatar_id) {
    const avatar = await prisma.files
      .findFirst({
        where: {
          id: input.ph_avatar_id,
          sender_id: userId,
          file_type: "pharmacy",
          pharmacies: { none: {} },
        },
        select: { id: true },
      })
      .catch(() => null);
    if (!avatar) return { ok: false, code: "INVALID_AVATAR" };
  }

  const coords = await resolveCoordinates(input.link);
  if (!coords) {
    return {
      ok: false,
      code: "NO_COORDINATES",
      errors: { link: "Unable to resolve coordinates from this link" },
    };
  }

  const [latitude, longitude] = coords;
  if (!isValidCoordinates(latitude, longitude)) {
    return { ok: false, code: "BAD_COORDINATES", errors: { link: "invalid cordinates" } };
  }

  try {
    const pharmacy = await prisma.pharmacies.create({
      data: {
        name: input.name,
        phone: input.phone,
        city: input.city,
        region: input.region,
        latitude: new Prisma.Decimal(latitude.toFixed(6)),
        longitude: new Prisma.Decimal(longitude.toFixed(6)),
        user_id: userId,
        ph_avatar_id: input.ph_avatar_id ?? undefined,
      },
    });

    void notifyAnalytics();
    return { ok: true, data: pharmacy };
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { ok: false, code: "DUPLICATE" };
    throw e; 
  }
}