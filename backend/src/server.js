import "dotenv/config"
import express, { raw } from "express";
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
        let city = null;
        let region = null;
        let locationSearchEmpty = false;

        if (req.user)
        {
            const user = await prisma.users.findUnique({
                where: {
                    user_id: req.user.user_id,
                }
            })
            if (user)
            {
                city = user.city;
                region = user.region;
            }
        }
        function filter(sort)
        {
            if (sort === 'Price asc')
                return ({products: { ppm_price: "asc" }})
            else if (sort === 'Price desc')
                return ({products: { ppm_price: "desc" }})
            return {pr_id: "asc"}
        }

        const rawData = req.query ?? {};

        const verified = rawData.verified === "true" ? true : undefined;
        const stock = rawData.in_stock === "true" ? true : undefined;
        const global = rawData.global === "true" ? true : false;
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
        

        const medicamentsPerPage = 5;

        let totalMedicaments = await prisma.listed_products.count({where})
        if (totalMedicaments > 0 && !global)
        {
            if (city)
            {
                where.pharmacies = {
                    OR: [
                        {
                            city: {
                            equals: city,
                            mode: "insensitive",
                            },
                        },
                        {
                            region : {
                                equals: region,
                                mode: "insensitive"
                            },
                        }
                    ]
                }
            }
            totalMedicaments = await prisma.listed_products.count({where})
            if (totalMedicaments === 0)
                locationSearchEmpty = true; 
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
            city,
            region,
            results,
            totalPages,
            medicamentsPerPage,
            locationSearchEmpty
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json(
            {
                error: error
            }
        )
    }
    

})

app.get("/search", async (req, res) => {
    try
    {
        const searchVal = req.query.q
        
        const results = await prisma.products.findMany(
            {
                where: {
                    name: {
                        contains: searchVal,
                        mode: "insensitive",
                    },
                },
                select: {
                    pr_id: true,
                    name: true,
                    ppm_price: true,
                    verified: true,
                },
                take: 5
            }
        )
        return res.json(results);
    }
    catch(error)
    {
        return res.status(500).json({
            error: error
        });
    }
})


app.listen(PORT, () =>{
    console.log(`listening in port : ${PORT}`)
})