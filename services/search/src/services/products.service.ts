import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";

const PER_PAGE = 5;

type ListParams = {
  search: string; verified?: boolean; inStock?: boolean;
  region?: string; city?: string; sort?: string; page: number;
};

function buildOrderBy(sort?: string): Prisma.listed_productsOrderByWithRelationInput[] {
  const tiebreaker = { id: Prisma.SortOrder.asc };
  if (sort === "Price asc")  return [{ products: { ppm_price: Prisma.SortOrder.asc } }, tiebreaker];
  if (sort === "Price desc") return [{ products: { ppm_price: Prisma.SortOrder.desc } }, tiebreaker];
  return [{ pr_id: Prisma.SortOrder.asc }, tiebreaker];
}

function buildWhere(p: ListParams): Prisma.listed_productsWhereInput {
  const verified = p.verified !== undefined ? { verified: p.verified } : {};
  const contains = { contains: p.search, mode: "insensitive" as const };

  return {
    OR: [
      { products: { name: contains, ...verified } },
      { products: { category: contains, ...verified } },
    ],
    ...(p.inStock !== undefined && { in_stock: p.inStock }),
    ...((p.region || p.city) && {
      pharmacies: {
        ...(p.region && { region: { equals: p.region, mode: "insensitive" as const } }),
        ...(p.city && { city: { equals: p.city, mode: "insensitive" as const } }),
      },
    }),
  };
}

export async function listProducts(p: ListParams) {
  const where = buildWhere(p);

  const [total, results] = await prisma.$transaction([
    prisma.listed_products.count({ where }),
    prisma.listed_products.findMany({
      where,
      skip: (p.page - 1) * PER_PAGE,
      take: PER_PAGE,
      orderBy: buildOrderBy(p.sort),
      include: {
        products: { select: { pr_id: true, name: true, form: true, dosage: true,
          is_reimbursable: true, base_remboursement: true, verified: true,
          ppm_price: true, category: true, manufacturer: true, amm_number: true } },
        pharmacies: { select: { ph_id: true, name: true, phone: true, city: true, region: true, latitude: true, longitude: true} },
      },
    }),
  ]);

  return { results, totalPages: Math.ceil(total / PER_PAGE) };
}