import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import fs from "node:fs";
import { Prisma } from "../generated/prisma/index";
import { prisma } from "../lib/prisma";
import { Redis } from "ioredis";

type JwtUser = {
  user_id?: string;
  role?: string;
  iat?: number;
  purpose?: string;
  exp?: number;
};

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser | null;
    }
  }
}

const redis = new Redis({
  host: process.env.REDIS_HOST ?? "redis",
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: 1,
  connectTimeout: 700,
  enableOfflineQueue: false
});

redis.on("error", (err) => {
  console.log("err")
  return;
});


const app = express();
const PORT = 3002;

app.use(
  cors({
    origin: process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL ,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");

async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies.access_token;
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
    }) as JwtUser;

    if (payload.purpose !== "access") {
      req.user = null;
      return next();
    }
    let blacklisted = false;
    try {
      const exists = await redis.exists(`blacklist:${token}`);
      blacklisted = exists === 1;
    } catch {
      const result = await prisma.blacklisted_tokens.findFirst({
        where: { token },
      });

      blacklisted = result !== null;
    }

    if (blacklisted) {
      req.user = null;
      return next();
    }
    req.user = payload;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  next();
}

function extractCoordinates(candidateUrl: string): [number, number] | null {
    if (!candidateUrl)
        return null;

    let url = candidateUrl;

    try {
        url = decodeURIComponent(candidateUrl);
    } catch {}

    let latitude: number;
    let longitude: number;

    // Format: @latitude,longitude
    const atIndex = url.indexOf("@");

    if (atIndex !== -1) {
        const coordinates = url.slice(atIndex + 1).split(",");

        latitude = Number(coordinates[0]);
        longitude = Number(coordinates[1]);

        if (coordinates[0]?.trim() && coordinates[1]?.trim())
            return [latitude, longitude];
    }

    // Format: !3dlatitude!4dlongitude
    const latIndex = url.indexOf("!3d");
    const lonIndex = url.indexOf("!4d");

    if (latIndex !== -1 && lonIndex > latIndex) {
        const latitudeText = url.slice(latIndex + 3, lonIndex);
        const longitudeText = url.slice(lonIndex + 3).split("!")[0];

        latitude = Number(latitudeText);
        longitude = Number(longitudeText);

        if (latitudeText.trim() && longitudeText.trim())
            return [latitude, longitude];
    }

    // Format: ?q=latitude,longitude
    try {
        const parsedUrl = new URL(url);
        const coordinates = parsedUrl.searchParams.get("q");

        if (coordinates) {
            const parts = coordinates.split(",");

            latitude = Number(parts[0]);
            longitude = Number(parts[1]);

            if (parts.length === 2 && parts[0].trim() && parts[1].trim())
                return [latitude, longitude];
        }
    } catch {}

    return null;
}

function isValidCoordinates(latitude: number, longitude: number): boolean {
    return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 && latitude <= 90 &&
        longitude >= -180 && longitude <= 180
    );
}


async function notifyAnalytics() {
  try {
    const res = await fetch(`${process.env.ADMIN_CONTAINER_URL}/admin/analytics`, {
      method: "POST",
      headers: { "send-analytics-key": process.env.SEND_ANALYTICS_KEY ?? "" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("Analytics responded with status", res.status);
  } catch (err) {
    console.error("Analytics server error:", err);
  }
}


async function resolveCoordinates(
  googleMapUrl: string
): Promise<[number, number] | null> {
  if (!googleMapUrl) {
    return null;
  }

  const directCoordinates = extractCoordinates(googleMapUrl);
  if (directCoordinates) {
    return directCoordinates;
  }

  try {
    const response = await fetch(googleMapUrl, {
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    return extractCoordinates(response.url);
  } catch (error) {
    return null;
  }
}

app.post("/api/pharmacies", authMiddleware, requireAuth, async (req: Request, res: Response) => {
  try {
    const userRole = req.user?.role;
    if (userRole !== "pharmacy") {
      return res.status(403).json({
        message: "only pharmacies can list pharmacies",
      });
    }

    const userId = req.user?.user_id;
    if (!userId) {
      return res.status(401).json({
        message: "missing user information",
      });
    }

    const existingPharmacy = await prisma.pharmacies.findUnique({
      where: { user_id: userId },
    });

    if (existingPharmacy) {
      return res.status(409).json({
        message: "You already have a pharmacy pending or accepted",
      });
    }

    const rawData = (req.body ?? {}) as Record<string, unknown>;
    const name = String(rawData.name ?? "").trim();
    const phone = String(rawData.phone ?? "").trim();
    const city = String(rawData.city ?? "").trim();
    const region = String(rawData.region ?? "").trim();

    const link = String(rawData.link ?? "").trim();
    const rc = String(rawData.rc ?? "").trim();
    const patente = String(rawData.patente ?? "").trim();
    const inpe = String(rawData.inpe ?? "").trim();

    const avatarId = typeof rawData.avatar_id === "string" ? rawData.avatar_id : null;


    if (avatarId)
    {
      try{
        const validAvatar = await prisma.files.findFirst({
          where: {
            id: avatarId,
            sender_id: userId,
            file_type: "pharmacy",
            pharmacies: { none: {} },
          },
          select: { id: true },
        });
        if (!validAvatar)
        {
          return res.status(400).json({ message: "Invalid pharmacy image." });
        }
      }
      catch // non UUID format make prisma throw
      {
          return res.status(400).json({ message: "Invalid pharmacy image." });
      }
    }
    const errors: Record<string, string> = {};

    if (!name) errors.name = "Pharmacy name is required";
    else if (!/^\p{L}+(?:[ -]\p{L}+)*$/u.test(name)) errors.name = "Invalid name";
    if (!phone) errors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(phone)) errors.phone = "invalid phone number";
    if (!city) errors.city = "City is required";
    if (!region) errors.region = "Region is required";
    if (!rc)  errors.rc = "Rc is required";
    if (!patente) errors.patente = "patente is required";
    if (!inpe) errors.inpe = "inpe is required";
    if (!link) errors.link = "Google map link is required"
    else 
    {
      try 
      {
        const linkUrl = new URL(link);
        
        const hostname = linkUrl.hostname.toLowerCase();

        const isGoogleMapsLink =
          linkUrl.protocol === "https:" &&
          (
            hostname === "maps.app.goo.gl" ||
            hostname === "goo.gl" ||
            (
              (hostname === "google.com" ||
                hostname.endsWith(".google.com")) &&
              linkUrl.pathname.startsWith("/maps")
            )
          );

        if (!isGoogleMapsLink)
            errors.link = "Please enter a valid Google Maps link";  
      } catch {
        errors.link = "Please enter a valid Google Maps link";
      }
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Validation failed.",
        errors,
      });
    }

    const coordinates = await resolveCoordinates(link);

    if (!coordinates) {
      return res.status(400).json({
        message: "Could not extract coordinates from Google Maps link",
        errors: {
          link: "Unable to resolve coordinates from this link",
        },
      });
    }

    const [latitude, longitude] = coordinates;

    if (!isValidCoordinates(latitude, longitude))
    {
      return res.status(400).json({
        message: "malformed Google maps link",
        errors: {
          link: "invalid cordinates",
        },
      });
    }


    const pharmacy = await prisma.pharmacies.create({
      data: {
        name,
        phone,
        city,
        region,
        inpe,
        rc,
        patente,
        latitude: new Prisma.Decimal(latitude.toFixed(6)),
        longitude: new Prisma.Decimal(longitude.toFixed(6)),
        user_id: userId,
        ph_avatar_id: avatarId ?? undefined,
      },
    });

    void notifyAnalytics();
    return res.status(201).json({
      message: "pharmacy listed successfully awaiting confirmation",
      pharmacy,
    });
  } catch (error) {
    const prismaError = error as { code?: string };
    if (prismaError.code === "P2002") {
      return res.status(409).json({
        message: "A pharmacy already exist with these values exist",
      });
    }

    return res.status(500).json({
      message: "Failed to create pharmacy.",
    });
  }
});

app.get("/api/home", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.user_id ?? null;
    const userRole = req.user?.role ?? null;

    const pharmacy =
      userId && userRole === "pharmacy"
        ? await prisma.pharmacies.findUnique({
            where: { user_id: userId },
            select: { status: true },
          })
        : null;

    const pharmacyCount = await prisma.pharmacies.count({
      where: { status: "accepted" },
    });

    const listedProducts = await prisma.listed_products.count();

    return res.json({
      userRole,
      listedProducts,
      pharmacyRequest: pharmacy?.status ?? null,
      pharmacyCount,
    });
  } catch (error) {
    console.error("Failed to fetch home data:", error);
    return res.status(500).json({ error: "Failed to fetch home data" });
  }
});


app.listen(PORT, () => {
  console.log(`HOME API running on http://localhost:${PORT}`);
});