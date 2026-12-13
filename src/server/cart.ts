import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";

const cookieName = "cart_id";
const thirtyDays = 60 * 60 * 24 * 30;

export async function getCartId() {
  return (await cookies()).get(cookieName)?.value ?? null;
}

// Finds this visitor's cart, or makes one. Only call this from an action.
export async function getOrCreateCartId() {
  const currentId = await getCartId();
  if (currentId) {
    const cart = await db.cart.findUnique({
      where: { id: currentId },
      select: { id: true },
    });
    if (cart) return cart.id;
  }

  // A random ID that can't be guessed, hidden from code in the browser.
  const cart = await db.cart.create({ data: { id: randomUUID() } });
  (await cookies()).set(cookieName, cart.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: thirtyDays,
    path: "/",
  });
  return cart.id;
}

// Reads the cart and works out every price from the database.
export async function readCart(
  client: Prisma.TransactionClient,
  cartId: string | null,
) {
  const items = cartId
    ? await client.cartItem.findMany({
        where: { cartId },
        orderBy: { id: "asc" },
        include: {
          variant: {
            include: {
              product: { include: { category: true, customizations: true } },
            },
          },
        },
      })
    : [];

  // Two lines can share one variant, so compare their sum with the stock.
  const wantedByVariant = new Map<string, number>();
  for (const item of items) {
    const wanted = wantedByVariant.get(item.variantId) ?? 0;
    wantedByVariant.set(item.variantId, wanted + item.quantity);
  }

  const lines = items.map((item) => {
    const { variant } = item;
    const { product } = variant;
    const extras = product.customizations.filter(
      (extra) => extra.isActive && item.customizationIds.includes(extra.id),
    );
    const unitPaise =
      variant.pricePaise +
      extras.reduce((total, extra) => total + extra.extraPaise, 0);

    const isSold =
      product.isActive &&
      variant.isActive &&
      extras.length === item.customizationIds.length;
    let problem: string | null = null;
    if (!isSold) problem = "No longer available. Please remove it.";
    else if (variant.stock < 1) problem = "Sold out. Please remove it.";
    else if (wantedByVariant.get(variant.id)! > variant.stock)
      problem = `Only ${variant.stock} left. Please lower the quantity.`;

    return {
      id: item.id,
      variantId: variant.id,
      productId: product.id,
      eggType: variant.eggType,
      productName: product.name,
      slug: product.slug,
      categorySlug: product.category.slug,
      variantLabel: variant.label,
      eggLabel: variant.eggType === "EGG" ? "With egg" : "Eggless",
      extras: extras.map((extra) => extra.label),
      cakeMessage: item.cakeMessage,
      instructions: item.instructions,
      quantity: item.quantity,
      unitPaise,
      linePaise: unitPaise * item.quantity,
      problem,
    };
  });

  return {
    lines,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    subtotalPaise: lines.reduce((total, line) => total + line.linePaise, 0),
    hasProblem: lines.some((line) => line.problem),
  };
}

// One page can ask many times, but the database is read only once.
export const getCart = cache(async () => readCart(db, await getCartId()));
