import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db";

// "use cache" keeps the answer for a short time, so pages load faster.
export async function getCategories() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return db.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true },
  });
}

export async function getCatalog() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  const products = await db.product.findMany({
    where: { isActive: true, variants: { some: { isActive: true } } },
    orderBy: [{ soldCount: "desc" }, { name: "asc" }],
    select: {
      name: true,
      slug: true,
      description: true,
      isFeatured: true,
      category: { select: { name: true, slug: true } },
      variants: {
        where: { isActive: true },
        select: { eggType: true, pricePaise: true, stock: true },
      },
    },
  });

  return products.map(({ variants, ...product }) => ({
    ...product,
    fromPaise: Math.min(...variants.map((variant) => variant.pricePaise)),
    hasSeveralPrices: new Set(variants.map((v) => v.pricePaise)).size > 1,
    inStock: variants.some((variant) => variant.stock > 0),
    eggLabel: getEggLabel(variants.map((variant) => variant.eggType)),
  }));
}

export type CatalogProduct = Awaited<ReturnType<typeof getCatalog>>[number];

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return db.product.findFirst({
    where: { slug, isActive: true, variants: { some: { isActive: true } } },
    select: {
      name: true,
      slug: true,
      description: true,
      ingredients: true,
      allergens: true,
      category: { select: { name: true, slug: true } },
      variants: {
        where: { isActive: true },
        orderBy: { pricePaise: "asc" },
        select: {
          id: true,
          label: true,
          eggType: true,
          pricePaise: true,
          stock: true,
        },
      },
      customizations: {
        where: { isActive: true },
        orderBy: [{ group: "asc" }, { extraPaise: "asc" }],
        select: { id: true, group: true, label: true, extraPaise: true },
      },
    },
  });
}

function getEggLabel(eggTypes: string[]) {
  const hasEgg = eggTypes.includes("EGG");
  const hasEggless = eggTypes.includes("EGGLESS");
  if (hasEgg && hasEggless) return "Egg and eggless";
  return hasEgg ? "Contains egg" : "Eggless";
}
