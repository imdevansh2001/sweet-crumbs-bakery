"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";
import { cancelOldUnpaidOrders, markPaid } from "@/server/orders";
import {
  createRazorpayOrder,
  getRazorpayKeys,
  getRazorpayPayment,
  isSignatureRight,
} from "@/server/razorpay";

const problem = "Payment could not start. Please try again.";

type StartResult =
  | { ok: false; message: string }
  | {
      ok: true;
      keyId: string;
      razorpayOrderId: string;
      amountPaise: number;
      name: string;
      email: string;
      phone: string;
    };

async function findOwnOrder(orderNumber: unknown) {
  const session = await getSession();
  const parsed = z.string().max(20).safeParse(orderNumber);
  if (!session || !parsed.success) return null;
  return db.order.findFirst({
    where: { orderNumber: parsed.data, userId: session.user.id },
    include: { payments: { where: { method: "RAZORPAY" } } },
  });
}

export async function startPayment(orderNumber: unknown): Promise<StartResult> {
  const keys = getRazorpayKeys();
  if (!keys) return { ok: false, message: problem };

  try {
    await cancelOldUnpaidOrders();
    const order = await findOwnOrder(orderNumber);
    const payment = order?.payments[0];
    if (!order || !payment) return { ok: false, message: problem };
    if (order.status !== "PENDING") {
      refresh();
      return { ok: false, message: "This order can’t be paid now." };
    }

    // The amount comes from our database, never from the browser.
    let razorpayOrderId = payment.razorpayOrderId;
    if (!razorpayOrderId) {
      const newId = await createRazorpayOrder(
        payment.amountPaise,
        order.orderNumber,
      );
      // If two clicks arrive together, only the first ID is kept.
      await db.payment.updateMany({
        where: { id: payment.id, razorpayOrderId: null },
        data: { razorpayOrderId: newId },
      });
      const saved = await db.payment.findUniqueOrThrow({
        where: { id: payment.id },
      });
      razorpayOrderId = saved.razorpayOrderId!;
    }

    return {
      ok: true,
      keyId: keys.keyId,
      razorpayOrderId,
      amountPaise: payment.amountPaise,
      name: order.customerName,
      email: order.email,
      phone: order.phone,
    };
  } catch (error) {
    console.error("Payment start failed", error);
    return { ok: false, message: problem };
  }
}

const verifySchema = z.object({
  orderNumber: z.string().max(20),
  paymentId: z.string().min(1).max(64),
  signature: z.string().min(1).max(200),
});

export async function verifyPayment(input: unknown) {
  const waiting = {
    ok: false,
    message: "We are still checking your payment. Please don’t pay again yet.",
  };
  const keys = getRazorpayKeys();
  const parsed = verifySchema.safeParse(input);
  if (!keys || !parsed.success) return waiting;
  const { orderNumber, paymentId, signature } = parsed.data;

  try {
    const order = await findOwnOrder(orderNumber);
    const razorpayOrderId = order?.payments[0]?.razorpayOrderId;
    if (!razorpayOrderId) return waiting;

    const text = `${razorpayOrderId}|${paymentId}`;
    if (!isSignatureRight(text, signature, keys.keySecret)) return waiting;

    // Ask Razorpay directly that the money really arrived.
    const paid = await getRazorpayPayment(paymentId);
    if (paid.order_id !== razorpayOrderId || !(await markPaid(paid))) {
      return waiting;
    }
    refresh();
    return { ok: true, message: "Payment received. Thank you!" };
  } catch (error) {
    console.error("Payment check failed", error);
    return waiting;
  }
}
