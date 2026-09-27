import "dotenv/config"
import express from "express";
import session from "express-session";
import cors from "cors";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import fs from "fs";

const app = express()
const PORT = 3003

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
app.use(express.json())
app.use(cookieParser());

function authMiddleware(req, res, next)
{
    try
    {
        const token = req.cookies.access_token;
        if (!token)
        {
            req.user = null;
            return next()
        }

        const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");

        const payload = jwt.verify(token, publicKey, {algorithms: ["RS256"]});

        req.user = payload;
        next();
    }
    catch(error)
    {
        req.user = null;
        next();
    }
}


app.get("/products", authMiddleware, async (req, res) => {
    try {
        
        const city = req.user ? req.user.city: null;
        const region = req.user ? req.user.region : null;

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
        

        const medicamentsPerPage = 5;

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