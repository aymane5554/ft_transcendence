import "dotenv/config";
import fs from "fs";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";

import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import e from "express";
import { equal } from "assert/strict";

const app = express();
const PORT = 3003;

type QueryElement = string | string[] | undefined
type LocationScope = "city" | "region" | "global";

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

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies.access_token;

    if (!token) {
      req.user = null;
      return next();
    }

    const publicKey = fs.readFileSync("./keys/public-key.pem", "utf8");
    const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"] }) as JwtUser;

    req.user = payload;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}


app.get("/products", authMiddleware, async (req: Request, res: Response) => {
  try {
    let city: string | null = null;
    let region: string | null = null;
    let locationSearchEmpty = false;

    if (req.user) {
      const user = await prisma.users.findUnique({
        where: {
          user_id: req.user.user_id,
        },
      });

      if (user) {
        city = user.city;
        region = user.region;
      }
    }
    const filter = (sort?: string | string[]): Prisma.listed_productsOrderByWithRelationInput => {
      const sortValue = Array.isArray(sort) ? sort[0] : sort;

      if (sortValue === "Price asc") {
        return { products: { ppm_price: Prisma.SortOrder.asc } };
      }

      if (sortValue === "Price desc") {
        return { products: { ppm_price: Prisma.SortOrder.desc } };
      }

      return { pr_id: Prisma.SortOrder.asc };
   };

    function getFirst(element : QueryElement) : string | undefined
    {
      if (Array.isArray(element))
        return  element[0] ??  undefined;
      return element ?? undefined
    }

    const rawData = (req.query ?? {}) as Record<string, string | string[] | undefined>;
    const verified =getFirst(rawData.verified)  === "true" ? true : undefined;
    const stock = getFirst(rawData.in_stock) === "true" ? true : undefined;
    const search = String(getFirst(rawData.search) ?? "").trim();

    const requestedLocation = getFirst(rawData.location);
    const location: LocationScope | undefined =
      requestedLocation === "city" ||
      requestedLocation === "region" ||
      requestedLocation === "global"
        ? requestedLocation
        : undefined;

    const where: Record<string, any> = {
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
            ...(verified !== undefined && { verified }),
          },
        },
        {
          products: {
            category: {
              contains: search,
              mode: "insensitive",
            },
            ...(verified !== undefined && { verified }),
          },
        },
      ],
    };

    const medicamentsPerPage = 5;

    let totalMedicaments = await prisma.listed_products.count({ where });

    if (totalMedicaments > 0 && (city || region) && location && location !== "global") {
      
      if (location == "city")
        where.pharmacies = {city : {equals: city, mode: "insensitive"}}
      else if (location  === "region")
        where.pharmacies = {region  : {equals: region, mode: "insensitive"}}
      totalMedicaments = await prisma.listed_products.count({ where });
      if (totalMedicaments === 0) {
        locationSearchEmpty = true;
      }
    }

    const totalPages = Math.ceil(totalMedicaments / medicamentsPerPage);
    const page = Number(rawData.curr_page) || 1;

    const results = await prisma.listed_products.findMany({
      where,
      skip: (page - 1) * medicamentsPerPage,
      take: medicamentsPerPage,
      orderBy: filter(rawData.Sort),
      include: {
        products: {
          select: {
            pr_id: true,
            name: true,
            is_reimbursable: true,
            verified: true,
            ppm_price: true,
          },
        },
        pharmacies: {
          select: {
            ph_id: true,
            name: true,
            phone: true,
            city: true,
            region: true,
          },
        },
      },
    });

    return res.status(200).json({
      islogged: !!req.user,
      city,
      region,
      results,
      totalPages,
      medicamentsPerPage,
      locationSearchEmpty,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ error });
  }
});

app.get("/search", async (req: Request, res: Response) => {
  try {
    const searchVal = String(req.query.q ?? "");

    const results = await prisma.products.findMany({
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
      take: 5,
    });

    return res.json(results);
  } catch (error) {
    return res.status(500).json({ error });
  }
});

app.listen(PORT, () => {
  console.log(`listening in port : ${PORT}`);
});