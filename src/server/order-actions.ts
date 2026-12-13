"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";
import { cancelUnpaidOrder } from "@/server/orders";

// Customers can cancel only before the bakery confirms the order.
export async function cancelOrder(input: unknown) {
  const tooLate = {
    ok: false,
    message: "This order can’t be cancelled now. Please contact us.",
  };
  const session = await getSession();
  const parsed = z.string().max(20).safeParse(input);
  if (!session || !parsed.success) return tooLate;

  try {
    const order = await db.order.findFirst({
      where: { orderNumber: parsed.data, userId: session.user.id },
      select: { id: true },
    });
    const isCancelled = order ? await cancelUnpaidOrder(order.id) : false;
    if (!isCancelled) {
      refresh();
      return tooLate;
    }
  } catch (error) {
    console.error("Cancel failed", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  updateTag("products");
  refresh();
  return { ok: true, message: "Order cancelled." };
}
