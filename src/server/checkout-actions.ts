"use server";

import { randomInt } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { formatPaise } from "@/lib/money";
import { checkoutSchema, quoteSchema } from "@/lib/validation/checkout";
import { getSession } from "@/server/auth";
import { getCart, getCartId, readCart } from "@/server/cart";
import { CheckoutError, getDelivery, getDiscount } from "@/server/checkout";
import { db } from "@/server/db";
import { cancelOldUnpaidOrders } from "@/server/orders";
import { isRazorpayReady } from "@/server/razorpay";

const loginMessage = "Please log in again.";

// Works out the total to show before the customer orders.
export async function getQuote(input: unknown) {
  const parsed = quoteSchema.safeParse(input);
  const session = await getSession();
  if (!parsed.success || !session) return null;

  const cart = await getCart();
  const [delivery, discount] = await Promise.all([
    getDelivery(db, parsed.data),
    getDiscount(
      db,
      parsed.data.couponCode,
      session.user.id,
      cart.subtotalPaise,
    ),
  ]);

  return {
    subtotalPaise: cart.subtotalPaise,
    deliveryPaise: delivery.paise,
    deliveryError: delivery.error,
    discountPaise: discount.paise,
    couponError: discount.error,
    totalPaise: cart.subtotalPaise - discount.paise + delivery.paise,
  };
}

export type OrderResult =
  | { ok: true; orderNumber: string }
  | { ok: false; message: string; fields?: Record<string, string[]> };

function makeOrderNumber() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from({ length: 8 }, () => letters[randomInt(32)]);
  return `SC-${code.join("")}`;
}

export async function placeOrder(input: unknown): Promise<OrderResult> {
  const session = await getSession();
  if (!session) return { ok: false, message: loginMessage };
  const userId = session.user.id;

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fix the boxes marked in red.",
      fields: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const data = parsed.data;
  if (data.paymentMethod === "RAZORPAY" && !isRazorpayReady()) {
    return { ok: false, message: "Online payment is not available." };
  }
  const cartId = await getCartId();
  if (!cartId) return { ok: false, message: "Your cart is empty." };

  const recentOrders = await db.order.count({
    where: { userId, createdAt: { gt: new Date(Date.now() - 10 * 60_000) } },
  });
  if (recentOrders >= 5) {
    return { ok: false, message: "Too many orders. Please wait 10 minutes." };
  }

  const orderNumber = makeOrderNumber();
  try {
    await cancelOldUnpaidOrders();
    // A transaction: either every step is saved, or none of them are.
    await db.$transaction(
      async (tx) => {
        // Locks make double-clicks and shared coupons wait their turn.
        await tx.$queryRaw`SELECT id FROM "Cart" WHERE id = ${cartId} FOR UPDATE`;
        if (data.couponCode) {
          await tx.$queryRaw`SELECT id FROM "Coupon" WHERE code = ${data.couponCode} FOR UPDATE`;
        }

        const cart = await readCart(tx, cartId);
        if (cart.lines.length === 0) {
          throw new CheckoutError("Your cart is empty.");
        }
        if (cart.hasProblem) {
          throw new CheckoutError("Please fix the problems in your cart.");
        }

        const delivery = await getDelivery(tx, data);
        if (delivery.error) throw new CheckoutError(delivery.error);
        const discount = await getDiscount(
          tx,
          data.couponCode,
          userId,
          cart.subtotalPaise,
        );
        if (discount.error) throw new CheckoutError(discount.error);

        const totalPaise =
          cart.subtotalPaise - discount.paise + delivery.paise;
        if (totalPaise !== data.shownTotalPaise) {
          throw new CheckoutError(
            `The total is now ${formatPaise(totalPaise)}. Please check it and try again.`,
          );
        }

        const isDelivery = data.fulfilment === "DELIVERY";
        const order = await tx.order.create({
          data: {
            orderNumber,
            userId,
            fulfilment: data.fulfilment,
            scheduledDate: new Date(`${data.date}T00:00:00Z`),
            timeSlot: data.timeSlot,
            customerName: data.customerName,
            email: data.email,
            phone: `+91${data.phone}`,
            addressLine1: isDelivery ? data.addressLine1 : null,
            addressLine2: isDelivery ? data.addressLine2 || null : null,
            city: isDelivery ? data.city : null,
            state: isDelivery ? data.state : null,
            pinCode: isDelivery ? data.pinCode : null,
            notes: data.notes || null,
            subtotalPaise: cart.subtotalPaise,
            discountPaise: discount.paise,
            deliveryPaise: delivery.paise,
            totalPaise,
            items: {
              createMany: {
                data: cart.lines.map((line) => ({
                  variantId: line.variantId,
                  productName: line.productName,
                  variantLabel: line.variantLabel,
                  eggType: line.eggType,
                  customizations: line.extras,
                  cakeMessage: line.cakeMessage,
                  instructions: line.instructions,
                  unitPricePaise: line.unitPaise,
                  quantity: line.quantity,
                  lineTotalPaise: line.linePaise,
                })),
              },
            },
            payments: {
              create: { method: data.paymentMethod, amountPaise: totalPaise },
            },
            inventoryRecords: {
              createMany: {
                data: cart.lines.map((line) => ({
                  variantId: line.variantId,
                  change: -line.quantity,
                  reason: "SALE" as const,
                })),
              },
            },
          },
        });

        // The same order every time, so two checkouts can't block each other.
        const lines = cart.lines.toSorted((a, b) =>
          a.variantId.localeCompare(b.variantId),
        );
        for (const line of lines) {
          const changed = await tx.productVariant.updateMany({
            where: { id: line.variantId, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });
          if (changed.count !== 1) {
            throw new CheckoutError(`${line.productName} just sold out.`);
          }
        }
        const products = cart.lines.toSorted((a, b) =>
          a.productId.localeCompare(b.productId),
        );
        for (const line of products) {
          await tx.product.update({
            where: { id: line.productId },
            data: { soldCount: { increment: line.quantity } },
          });
        }

        if (discount.couponId) {
          await tx.couponRedemption.create({
            data: { couponId: discount.couponId, userId, orderId: order.id },
          });
        }
        await tx.cartItem.deleteMany({ where: { cartId } });
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
  } catch (error) {
    if (error instanceof CheckoutError) {
      refresh();
      return { ok: false, message: error.message };
    }
    console.error("Order failed", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  updateTag("products");
  return { ok: true, orderNumber };
}
