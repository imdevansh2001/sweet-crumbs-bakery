import type { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import type { razorpayPaymentSchema } from "@/server/razorpay";

const minutesToPay = 30;

// Makes payment and cancelling wait for each other.
function lockOrder(tx: Prisma.TransactionClient, orderId: string) {
  return tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderId} FOR UPDATE`;
}

const patient = { maxWait: 10_000, timeout: 30_000 };

// Safe to run many times for one payment: only the first run changes anything.
export async function markPaid(paid: z.infer<typeof razorpayPaymentSchema>) {
  if (paid.status !== "captured" || paid.currency !== "INR") return false;

  const found = await db.payment.findUnique({
    where: { razorpayOrderId: paid.order_id },
  });
  if (!found || found.amountPaise !== paid.amount) {
    console.error("Razorpay payment does not match an order", paid.id);
    return false;
  }

  await db.$transaction(async (tx) => {
    await lockOrder(tx, found.orderId);
    const changed = await tx.payment.updateMany({
      where: { id: found.id, status: { in: ["PENDING", "FAILED"] } },
      data: { status: "PAID", razorpayPaymentId: paid.id },
    });
    if (changed.count === 0) {
      const saved = await tx.payment.findUnique({ where: { id: found.id } });
      if (saved?.razorpayPaymentId !== paid.id) {
        console.error("Second payment for one order, refund it", paid.id);
      }
      return;
    }
    const confirmed = await tx.order.updateMany({
      where: { id: found.orderId, status: "PENDING" },
      data: { status: "CONFIRMED" },
    });
    if (confirmed.count === 0) {
      console.error("Paid after the order was cancelled, refund it", paid.id);
    }
  }, patient);
  return true;
}

export async function markFailed(razorpayOrderId: string) {
  // A paid order never goes back to failed.
  await db.payment.updateMany({
    where: { razorpayOrderId, status: "PENDING" },
    data: { status: "FAILED" },
  });
}

// Customers can cancel a new order that is not paid.
export function cancelUnpaidOrder(orderId: string) {
  return cancelOrder(orderId, ["PENDING"], false);
}

// The owner can cancel until the order leaves, even if it is paid.
export function cancelByOwner(orderId: string) {
  return cancelOrder(orderId, ["PENDING", "CONFIRMED", "PREPARING"], true);
}

// Cancels an order, returns its stock and frees its coupon.
async function cancelOrder(
  orderId: string,
  allowed: string[],
  canBePaid: boolean,
) {
  return db.$transaction(async (tx) => {
    await lockOrder(tx, orderId);
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { variant: true } }, payments: true },
    });
    if (
      !order ||
      !allowed.includes(order.status) ||
      (!canBePaid &&
        order.payments.some((payment) => payment.status === "PAID"))
    ) {
      return false;
    }

    await tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    });
    await tx.couponRedemption.deleteMany({ where: { orderId } });

    const items = order.items
      .filter((item) => item.variant !== null)
      .toSorted((a, b) => a.variantId!.localeCompare(b.variantId!));
    for (const item of items) {
      await tx.productVariant.update({
        where: { id: item.variantId! },
        data: { stock: { increment: item.quantity } },
      });
      await tx.inventoryRecord.create({
        data: {
          variantId: item.variantId!,
          orderId,
          change: item.quantity,
          reason: "CANCELLATION",
        },
      });
    }
    const products = items.toSorted((a, b) =>
      a.variant!.productId.localeCompare(b.variant!.productId),
    );
    for (const item of products) {
      await tx.product.update({
        where: { id: item.variant!.productId },
        data: { soldCount: { decrement: item.quantity } },
      });
    }
    return true;
  }, patient);
}

// Frees items that people reserved but did not pay for in time.
export async function cancelOldUnpaidOrders() {
  const old = await db.order.findMany({
    where: {
      status: "PENDING",
      createdAt: { lt: new Date(Date.now() - minutesToPay * 60_000) },
      payments: {
        some: { method: "RAZORPAY" },
        none: { status: { in: ["PAID", "REFUNDED"] } },
      },
    },
    select: { id: true },
    take: 5,
  });
  for (const order of old) await cancelUnpaidOrder(order.id);
}
