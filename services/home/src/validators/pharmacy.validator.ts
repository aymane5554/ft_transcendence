import { z } from "zod";
import { moroccoRegions } from "../utils/moroccoRegions";

function isGoogleMapsLink(link: string) {
  try {
    const u = new URL(link);
    const h = u.hostname.toLowerCase();
    return (
      u.protocol === "https:" &&
      (h === "maps.app.goo.gl" ||
        h === "goo.gl" ||
        ((h === "google.com" || h.endsWith(".google.com")) && u.pathname.startsWith("/maps")))
    );
  } catch {
    return false;
  }
}

const text = (required: string) => z.string({ message: required }).trim().min(1, required);

export const pharmacySchema = z
  .object({
    name: text("Pharmacy name is required").max(100, "Pharmacy name is too long").regex(/^\p{L}+(?:[ -]\p{L}+)*$/u, "Invalid name"),
    phone: text("Phone number is required").regex(/^\d{10}$/, "invalid phone number"),
    city: text("City is required"),
    region: text("Region is required"),
    link: text("Google map link is required").max(2048, "Google Maps link is too long").refine(isGoogleMapsLink, "Please enter a valid Google Maps link"),
    avatar_id: z.string().optional().catch(undefined),
  })
  .refine(({city, region}) => moroccoRegions.get(region)?.includes(city), {
    message: "invalid city or region",
    path: ["city"],
  }) 
  .transform(({ avatar_id, ...rest }) => ({ ...rest, avatarId: avatar_id ?? null }));

export type PharmacyInput = z.output<typeof pharmacySchema>;

export function validatePharmacyInput(body: unknown) {
  const result = pharmacySchema.safeParse(body ?? {});
  if (result.success) return { data: result.data, errors: null };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "body");
    if (!(key in errors)) errors[key] = issue.message;
  }
  return { data: null, errors };
}