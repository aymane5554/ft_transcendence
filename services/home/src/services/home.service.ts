import { prisma } from "../../lib/prisma.js";

export async function getHomeData(userId: string | null, userRole: string | null) {
  const [pharmacy, pharmacyCount, listedProducts] = await Promise.all([
    userId && userRole === "pharmacy"
      ? prisma.pharmacies.findUnique({
          where: { user_id: userId },
          select: { status: true },
        })
      : null,
    prisma.pharmacies.count({ where: { status: "accepted" } }),
    prisma.listed_products.count(),
  ]);

  return {
    userRole,
    listedProducts,
    pharmacyRequest: pharmacy?.status ?? null,
    pharmacyCount,
  };
}