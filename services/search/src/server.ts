import "dotenv/config";
import cors from "cors";
import express, {type Request, type Response } from "express";

import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";

const app = express();
const PORT = 3003;

type QueryElement = string | string[] | undefined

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
    origin: process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL,
    credentials: true,
  }),
);

const medicamentsPerPage = 5;

app.get("/products", async (req: Request, res: Response) => {
  try {
    const filter = (sort?: string | string[]): Prisma.listed_productsOrderByWithRelationInput[] => 
      {
        const sortValue = Array.isArray(sort) ? sort[0] : sort;
        const tiebreaker = { id: Prisma.SortOrder.asc };

        if (sortValue === "Price asc") {
          return [{ products: { ppm_price: Prisma.SortOrder.asc } }, tiebreaker];
        }

        if (sortValue === "Price desc") {
          return [{ products: { ppm_price: Prisma.SortOrder.desc } }, tiebreaker];
        }

        return [{ pr_id: Prisma.SortOrder.asc }, tiebreaker];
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
   
    const regionData = getFirst(rawData.region) ;
    const cityData = getFirst(rawData.city);

    const isGlobal = regionData === "global";


    const region = isGlobal ? undefined : regionData;
  const city = isGlobal ? undefined : cityData;
    

    const where: Record<string, any> = {
      OR: [
        {
          products: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
        {
          products: {
            category: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      ],
    };

    if (stock !== undefined)
      where.in_stock = stock

    if (verified !== undefined) {
      where.OR[0].products.verified = verified;
      where.OR[1].products.verified = verified;
  } 
  if (region || city)
  {
    where.pharmacies = {
        ...(region ? { region: { equals: region, mode: "insensitive" } } : {}),
        ...(city ? { city: { equals: city, mode: "insensitive" } } : {}),
      };
  }
  const totalMedicaments = await prisma.listed_products.count({ where });
  const totalPages = Math.ceil(totalMedicaments / medicamentsPerPage);
  const parsedPage = Number(rawData.curr_page);

  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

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
          form: true,
          dosage: true,
          is_reimbursable: true,
          base_remboursement: true,
          verified: true,
          ppm_price: true,
          category: true,
          manufacturer: true,
          amm_number: true,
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
    results,
    totalPages  
  });
  } catch (error : any) {
    console.log(error.message);
    return res.status(500).json({ error: "internal server error" });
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
  } catch (error : any) {
    console.log(error.message);
    return res.status(500).json({ error: "internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`listening in port : ${PORT}`);
});