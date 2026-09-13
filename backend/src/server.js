import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "../lib/prisma.js";

const app = express();
const PORT = 3002;

app.use(cors({
    origin: "http://localhost:3001",
    credentials: true
}));

app.use(express.json());

app.get("/api/home", async(req, res) =>{

    try{

        const lat = Number(req.query.lat);
        const lon = Number(req.query.lon);
        const hasLocation = Number.isFinite(lat) && Number.isFinite(lon);
    
        const [pharmacyCount, closest, nearbyCount] = await Promise.all([
            prisma.pharmacies.count(),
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
        return res.json({
            pharmacyCount,
            closest: closest[0] ?? null,
            nearbyCount: Number(nearbyCount[0]?.count ?? 0)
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