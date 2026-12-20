import "server-only";

import { getDatabase } from "@/server/db";

export async function listPromotionsByCity(citySlug: string) {
  const now = new Date();
  const eligibleBranch = {
    isActive: true,
    city: { slug: citySlug },
  };

  const promotions = await getDatabase().promotion.findMany({
    where: {
      status: "PUBLISHED",
      startsAt: { lte: now },
      endsAt: { gt: now },
      merchant: { isActive: true },
      branches: { some: { branch: eligibleBranch } },
    },
    orderBy: [{ startsAt: "desc" }, { id: "asc" }],
    take: 30,
    select: {
      slug: true,
      title: true,
      productName: true,
      category: true,
      kind: true,
      percentOff: true,
      amountRupiah: true,
      buyQuantity: true,
      freeQuantity: true,
      minimumSpendRupiah: true,
      imageUrl: true,
      terms: true,
      startsAt: true,
      endsAt: true,
      merchant: { select: { slug: true, name: true } },
      branches: {
        where: { branch: eligibleBranch },
        orderBy: [{ branch: { name: "asc" } }, { branchId: "asc" }],
        select: {
          branch: {
            select: {
              slug: true,
              name: true,
              address: true,
              city: { select: { slug: true, name: true, timeZone: true } },
            },
          },
        },
      },
      usageWindows: {
        orderBy: [{ weekday: "asc" }, { startsMinute: "asc" }],
        select: { weekday: true, startsMinute: true, endsMinute: true },
      },
    },
  });

  return promotions.map(({ branches, ...promotion }) => ({
    ...promotion,
    branches: branches.map(({ branch }) => branch),
  }));
}
