import "dotenv/config"
import express from "express";
import session from "express-session";
import cors from "cors";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";

const app = express()
const PORT = 3003

app.set("trust proxy", 1); //needed to receive from ip location directly

app.use(cors({
    origin: "http://localhost:3000"
}));
app.use(express.json())
app.use(session({
    secret: process.env.SESSION_SECRET || "ft-transcendence-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 30 * 60 * 1000,
    },
}));

import geoip from "geoip-lite";

function resolveLocation(ip) {
    if (!ip || ip === "::1" || ip === "127.0.0.1" || ip.startsWith("::ffff:")) {
        return { city: null, region: null };
    }

    try {
        const cleanIp = ip.replace(/^::ffff:/, "");
        const geo = geoip.lookup(cleanIp);
        if (!geo) return { city: null, region: null };
        return { city: geo.city || null, region: geo.region || null };
    } catch {
        return { city: null, region: null };
    }
}

app.get("/products", async (req, res) => {
    try {
        
        const { city, region } = resolveLocation(req.ip);

        function filter(sort)
        {
            if (sort === 'Price asc')
                return ({products: { ppm_price: "asc" }})
            else if (sort === 'Price desc')
                return ({products: { ppm_price: "desc" }})
            return {pr_id: "asc"}
        }

        const rawData = req.query ?? {};

        const verified = rawData.verified === "true" ? true : rawData.verified === "false" ? false : undefined;
        const stock = rawData.in_stock === "true" ? true : rawData.in_stock === "false" ? false : undefined;
        const search = String(rawData.search ?? "").trim();
        const where = {
            ...(stock !== undefined && {
                in_stock: stock,
            }),
            OR: [
                {
                    products: {
                        name: {
                            contains: search,
                            mode: "insensitive",
                        },
                        ...(verified !== undefined && {
                            verified,
                        }),
                    },
                },
                {
                    products: {
                        category: {
                            contains: search,
                            mode: "insensitive",
                        },
                        ...(verified !== undefined && {
                            verified,
                        }),
                    },
                },
        ],
        };
        if (city)
        {
            where.pharmacy = {
                city:{
                    equals: city,
                    mode: "insensitive",
                },
            }
        }
        

        const medicamentsPerPage = 3;

        let totalMedicaments = await prisma.listed_products.count({where})
        if (city && totalMedicaments === 0)
        {
            if (region)
            {
                where.pharmacy = {
                    region :{
                        equals: region,
                        mode: "insensitive"
                    },
                }
            }
            totalMedicaments = await prisma.listed_products.count({where})
        }


        const totalPages = Math.ceil(totalMedicaments / medicamentsPerPage)

        const page = Number(rawData.curr_page) || 1;
        const results = await prisma.listed_products.findMany({
            where,
            skip: (page - 1) * medicamentsPerPage,
            take: medicamentsPerPage,
            orderBy: filter(rawData.Sort),
            include: {
                products: 
                {
                    select: {
                        pr_id: true,
                        name: true,
                        is_reimbursable: true,
                        verified: true,
                        ppm_price: true
                    }
                },
                pharmacies: {
                    select: {
                        ph_id: true,
                        name: true,
                        phone: true,
                        city: true,
                        region: true
                    }
                }
            }
        })
        return res.status(200).json({
            results,
            totalPages,
            medicamentsPerPage
        })
    } catch (error) {
        return res.status(500).json(
            {
                error: error
            }
        )
    }
    

})

app.listen(PORT, () =>{
    console.log(`listening in port : ${PORT}`)
})