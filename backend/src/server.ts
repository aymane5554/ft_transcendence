import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import fs from "node:fs";
import { Prisma } from "../generated/prisma/index";
import { prisma } from "../lib/prisma";

type JwtUser = {
  user_id?: string;
  role?: string;
  iat?: number;
  exp?: number;
};

declare global {
  namespace Express {
    interface Request {
      user?: JwtUser | null;
    }
  }
}

const app = express();
const PORT = 3002;

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");

function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies.access_token;

    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, publicKey, {
      algorithms: ["RS256"],
    }) as JwtUser;

    req.user = payload;
    next();
  } catch (error) {
    req.user = null;
    next();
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

    const rawData = (req.body ?? {}) as Record<string, unknown>;
    const name = String(rawData.name ?? "").trim();
    const phone = String(rawData.phone ?? "").trim();
    const city = String(rawData.city ?? "").trim();
    const region = String(rawData.region ?? "").trim();
    const latitudeInput = rawData.latitude;
    const longitudeInput = rawData.longitude;
    const latitude = Number(latitudeInput);
    const longitude = Number(longitudeInput);
    const errors: Record<string, string> = {};

    if (!name) errors.name = "Pharmacy name is required";
    if (!phone) errors.phone = "Phone number is required";
    else if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) errors.phone = "invalid phone number";
    if (!city) errors.city = "City is required";
    if (!region) errors.region = "Region is required";
    if (latitudeInput === undefined || latitudeInput === null || latitudeInput === "") {
      errors.latitude = "Latitude is required";
    } else if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      errors.latitude = "Latitude need to be between -90 and 90";
    }
    if (longitudeInput === undefined || longitudeInput === null || longitudeInput === "") {
      errors.longitude = "Longitude is required";
    } else if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      errors.longitude = "Longitude must be between -180 and 180.";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Validation failed.",
        errors,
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

    const pharmacy = await prisma.pharmacies.create({
      data: {
        name,
        phone,
        city,
        region,
        latitude: new Prisma.Decimal(latitude.toFixed(6)),
        longitude: new Prisma.Decimal(longitude.toFixed(6)),
        user_id: userId,
      },
    });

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
    let userRole: string | null = null;
    let userId: string | null = null;
    let pharmacyRequest = null;

    if (req.user) {
      userRole = req.user.role ?? null;
      userId = req.user.user_id ?? null;

      pharmacyRequest =
        userRole === "pharmacy" && userId
          ? await prisma.pharmacies.findUnique({
              where: { user_id: userId },
            })
          : null;
    }

    const pharmacyCount = await prisma.pharmacies.count({
      where: {
        status: "accepted",
      },
    });

    return res.json({
      userRole,
      pharmacyRequest: pharmacyRequest?.status,
      pharmacyCount,
    });
  } catch (error) {
    console.error("Failed to fetch home data:", error);
    return res.status(500).json({
      error: "Failed to fetch home data",
    });
  }
});

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`HOME API running on http://localhost:${PORT}`);
});