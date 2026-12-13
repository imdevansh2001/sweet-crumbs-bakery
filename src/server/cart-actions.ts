"use server";

import { refresh } from "next/cache";
import { maxPerLine } from "@/lib/cart-limits";
import {
  addToCartSchema,
  changeQuantitySchema,
  removeItemSchema,
} from "@/lib/validation/cart";
import { getCartId, getOrCreateCartId } from "@/server/cart";
import { db } from "@/server/db";

export type CartResult = { ok: boolean; message: string };

const maxLines = 30;

function fail(message: string): CartResult {
  return { ok: false, message };
}

// Input is "unknown" because anyone can send anything to the server.
export async function addToCart(input: unknown): Promise<CartResult> {
  const parsed = addToCartSchema.safeParse(input);
  if (!parsed.success) return fail("Please check your choices and try again.");
  const data = parsed.data;

  const variant = await db.productVariant.findFirst({
    where: {
      id: data.variantId,
      isActive: true,
      product: { isActive: true },
    },
    include: {
      product: {
        include: {
          category: true,
          customizations: { where: { isActive: true } },
        },
      },
    },
  });
  if (!variant) return fail("This product is not available.");

  // Every group, such as Flavor, needs exactly one choice from this product.
  const { customizations, category } = variant.product;
  const chosen = customizations.filter((item) =>
    data.customizationIds.includes(item.id),
  );
  const groups = new Set(customizations.map((item) => item.group));
  const chosenGroups = new Set(chosen.map((item) => item.group));
  if (
    chosen.length !== data.customizationIds.length ||
    chosen.length !== groups.size ||
    chosenGroups.size !== groups.size
  ) {
    return fail("Please check your choices and try again.");
  }

  const isCake = category.slug === "cakes";
  const cakeMessage = isCake ? data.cakeMessage : null;
  const instructions = isCake ? data.instructions : null;
  const customizationIds = chosen.map((item) => item.id).sort();

  const cartId = await getOrCreateCartId();
  const items = await db.cartItem.findMany({ where: { cartId } });

  const inCart = items
    .filter((item) => item.variantId === variant.id)
    .reduce((total, item) => total + item.quantity, 0);
  if (inCart + data.quantity > variant.stock) {
    return fail(
      `Only ${variant.stock} in stock. Your cart already has ${inCart}.`,
    );
  }

  // The same product with the same choices joins the line already there.
  const sameLine = items.find(
    (item) =>
      item.variantId === variant.id &&
      item.cakeMessage === cakeMessage &&
      item.instructions === instructions &&
      item.customizationIds.join() === customizationIds.join(),
  );
  if ((sameLine?.quantity ?? 0) + data.quantity > maxPerLine) {
    return fail(`You can have up to ${maxPerLine} of this in your cart.`);
  }

  if (sameLine) {
    await db.cartItem.update({
      where: { id: sameLine.id },
      data: { quantity: { increment: data.quantity } },
    });
  } else {
    if (items.length >= maxLines) return fail("Your cart is full.");
    await db.cartItem.create({
      data: {
        cartId,
        variantId: variant.id,
        quantity: data.quantity,
        customizationIds,
        cakeMessage,
        instructions,
      },
    });
  }

  refresh();
  return { ok: true, message: "Added to your cart." };
}

export async function changeQuantity(input: unknown): Promise<CartResult> {
  const parsed = changeQuantitySchema.safeParse(input);
  const cartId = await getCartId();
  if (!parsed.success || !cartId) return fail("That quantity isn't allowed.");
  const { itemId, quantity } = parsed.data;

  // Checking cartId stops one visitor from changing another visitor's cart.
  const item = await db.cartItem.findFirst({
    where: { id: itemId, cartId },
    include: { variant: true },
  });
  if (!item) return fail("This item is no longer in your cart.");

  if (quantity > item.quantity) {
    const others = await db.cartItem.aggregate({
      where: { cartId, variantId: item.variantId, id: { not: itemId } },
      _sum: { quantity: true },
    });
    if ((others._sum.quantity ?? 0) + quantity > item.variant.stock) {
      return fail(`Only ${item.variant.stock} in stock.`);
    }
  }

  await db.cartItem.updateMany({
    where: { id: itemId, cartId },
    data: { quantity },
  });
  refresh();
  return { ok: true, message: "Quantity updated." };
}

export async function removeItem(input: unknown): Promise<CartResult> {
  const parsed = removeItemSchema.safeParse(input);
  const cartId = await getCartId();
  if (!parsed.success || !cartId) return fail("This item can't be removed.");

  await db.cartItem.deleteMany({
    where: { id: parsed.data.itemId, cartId },
  });
  refresh();
  return { ok: true, message: "Item removed." };
}
