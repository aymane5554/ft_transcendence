import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
import fs from "fs";


const app = express();
const PORT = 3002;

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

function authMiddleware(req, res, next)
{

    try
    {
        const token = req.cookies.access_token;

        if (!token)
        {
            return res.status(401).json({
                message: "Not authenticated"
            });
        }

        const publicKey = fs.readFileSync(
            "./keys/public-key.pem",
            "utf8"
        );

        const payload = jwt.verify(token, publicKey, {
            algorithms: ["RS256"]
        });

        req.user = payload;

        next(); //finished with middleware process with next
    }
    catch (error)
    {
        console.error("JWT ERROR:", error);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

app.post("/api/pharmacies", authMiddleware, async(req, res) =>
{
    try{
        const userRole = req.user.role
        if (userRole !== 'pharmacy')
        {
            return res.status(403).json(
                {
                    message : "only pharmacies can list pharmacies"
                }  )
        }
        const userId = req.user.user_id;
        if (!userId)
        {
            return res.status(401).json(
                {
                    message: "missing user information"
                })
        }
        const rawData = req.body ?? {};
        const name = String(rawData.name ?? "").trim();
        const phone = String(rawData.phone ?? "").trim();
        const city = String(rawData.city ?? "").trim();
        const region = String(rawData.region ?? "").trim();
        const latitudeInput = rawData.latitude;
        const longitudeInput = rawData.longitude;
        const latitude = Number(latitudeInput);
        const longitude = Number(longitudeInput);

        const errors = {};
         if (!name) 
            errors.name = "Pharmacy name is required";
        if (!phone)
            errors.phone = "Phone number is required";
        else if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) 
            errors.phone = "invalid phone number"
        if (!city)
            errors.city = "City is required"
        if (!region)
            errors.region = "Region is required"
        if (latitudeInput === undefined || latitudeInput === null || latitudeInput === "")
            errors.latitude = "Latitude is required";
        else if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
            errors.latitude = "Latitude need to be between -90 and 90";
        if (longitudeInput === undefined || longitudeInput === null || longitudeInput === "")
            errors.longitude = "Longitude is required";
        else if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) 
            errors.longitude = "Longitude must be between -180 and 180.";
        if (Object.keys(errors).length > 0)
        {
            return res.status(400).json(
                {
                    message: "Validation failed.",
                    errors
                });
        }
        const existingPharmacy = await prisma.pharmacies.findUnique(
            {
                where: {user_id: userId}
            }
        )
        if (existingPharmacy)
        {
            return res.status(409).json(
                {
                    message: "You already have a pharmacy pending or accepted"
                }
            )
        }

        const pharmacy = await prisma.pharmacies.create(
            {
                data : 
                {
                    name,
                    phone,
                    city,
                    region,
                    latitude: new Prisma.Decimal(latitude.toFixed(6)),
                    longitude: new Prisma.Decimal(longitude.toFixed(6)),
                    user_id: userId
                }
            }
        )

        return res.status(201).json({
            message: "pharmacy listed successfully awaiting confirmation",
            pharmacy
        })
    }
    catch (error)
    {
        if (error?.code === "P2002")
        {
            return res.status(409).json(
                {
                    message: "A pharmacy already exist with these values exist"
                }
            )
        }
        return res.status(500).json({
                    message: "Failed to create pharmacy."
                });
            }
})


app.get("/api/home/pharmacy-count", async(req, res) =>{
    try{
        const pharmacyCount = await prisma.pharmacies.count({
            where: {
                status: 'accepted'
            }
        });
        return res.json({
            pharmacyCount
        })
    }
    catch(error)
    {
        console.log(error);
        return res.status(500).json(
            {
                error: 'Failed to fetch home pharmacy-count'
            }
        )
    }
})

app.get("/api/home-location", async (req, res) =>{
    try
    {
        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);
        const hasLocation = Number.isFinite(lat) && Number.isFinite(lon);

        const [closest, nearbyCount] = await Promise.all([
            hasLocation ? prisma.$queryRaw`
            SELECT
                ph_id,
                name,
                region,
                city,
                views,
    
                2 * 6371 * ASIN(
                    SQRT(
                        POWER(
                            SIN(
                                RADIANS(latitude - ${lat}) / 2
                            ),
                            2
                        )
                        +
                        COS(RADIANS(${lat}))
                        * COS(RADIANS(latitude))
                        * POWER(
                            SIN(
                                RADIANS(longitude - ${lon}) / 2
                            ),
                            2
                        )
                    )
                ) AS distance
    
            FROM "pharmacies"
            ORDER BY distance ASC
            LIMIT 1;
        ` : Promise.resolve([]),
            hasLocation ? prisma.$queryRaw`
        SELECT COUNT(*) AS count
        FROM "pharmacies"
        WHERE
            2 * 6371 * ASIN(
                SQRT(
                    POWER(SIN(RADIANS(latitude - ${lat}) / 2), 2)
                    +
                    COS(RADIANS(${lat}))
                    * COS(RADIANS(latitude))
                    * POWER(SIN(RADIANS(longitude - ${lon}) / 2), 2)
                )
            ) <= 10;` : Promise.resolve([])
        ])
    
        return (res.json({
            closest: closest[0] ?? null,
            nearbyCount: Number(nearbyCount[0]?.count ?? 0)
        }))
    }
    catch(error)
    {
        console.error("Failed to fetch home data:", error)
        return res.status(500).json({
            error: "Failed to fetch home data"
        });
    }
})

app.get("/api/home", authMiddleware, async(req, res) =>
     {
    try{

        const userRole = req.user.role;
        const userId = req.user.user_id;

        const pharmacyRequest = userRole === "pharmacy"
            ? await prisma.pharmacies.findUnique({
                where: { user_id: userId 
                }
            })
            : null;
        return res.json({
            userRole,
            pharmacyRequest: pharmacyRequest?.status 
        })
    } catch(error)
    {
        console.error("Failed to fetch home data:", error);
        return res.status(500).json({
            error: "Failed to fetch home data"
        });
    }
})

app.listen(PORT, () => {
    console.log(`HOME API running on http://localhost:${PORT}`);
});