import { prisma } from "../../lib/prisma.js";

export async function searchResults(search: string)
{
    const results = await prisma.products.findMany({
      where: {
        name: {
          contains: search,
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

    return results;
}