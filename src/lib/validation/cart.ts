import { z } from "zod";

import { maxPerLine } from "@/lib/cart-limits";

const id = z.string().min(1).max(64);
const shortText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((text) => text || null);

export const quantitySchema = z.number().int().min(1).max(maxPerLine);

export const addToCartSchema = z.object({
  variantId: id,
  customizationIds: z.array(id).max(10),
  quantity: quantitySchema,
  cakeMessage: shortText(40),
  instructions: shortText(200),
});

export const changeQuantitySchema = z.object({
  itemId: id,
  quantity: quantitySchema,
});

export const removeItemSchema = z.object({ itemId: id });
