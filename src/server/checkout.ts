import type { Prisma } from "@/generated/prisma/client";
import { formatPaise } from "@/lib/money";
import { pinCodePattern } from "@/lib/validation/checkout";

// Safe to show to customers. Other errors stay on the server.
export class CheckoutError extends Error {}

type Client = Prisma.TransactionClient;

type QuoteInput = {
  fulfilment: "DELIVERY" | "PICKUP";
  pinCode: string;
  couponCode: string;
};

export async function getDelivery(client: Client, input: QuoteInput) {
  if (input.fulfilment === "PICKUP") return { paise: 0, error: null };
  if (!pinCodePattern.test(input.pinCode)) {
    return { paise: 0, error: "Enter a 6-digit PIN code." };
  }
  const area = await client.deliveryPinCode.findUnique({
    where: { pinCode: input.pinCode },
  });
  if (!area?.isActive) {
    return { paise: 0, error: "We don’t deliver to this PIN code yet." };
  }
  return { paise: area.chargePaise, error: null };
}

export async function getDiscount(
  client: Client,
  code: string,
  userId: string,
  subtotalPaise: number,
) {
  const none = { paise: 0, couponId: null };
  if (!code) return { ...none, error: null };

  const coupon = await client.coupon.findUnique({
    where: { code },
    include: {
      _count: { select: { redemptions: true } },
      redemptions: { where: { userId }, select: { id: true } },
    },
  });

  if (!coupon?.isActive) {
    return { ...none, error: "This coupon doesn’t work." };
  }
  if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
    return { ...none, error: "This coupon is too old." };
  }
  if (coupon.redemptions.length > 0) {
    return { ...none, error: "You already used this coupon." };
  }
  if (coupon.usageLimit !== null && coupon._count.redemptions >= coupon.usageLimit) {
    return { ...none, error: "This coupon is used up." };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    const minimum = formatPaise(coupon.minOrderPaise);
    return { ...none, error: `This coupon needs an order of ${minimum}.` };
  }

  const full =
    coupon.type === "PERCENT"
      ? Math.floor((subtotalPaise * coupon.value) / 100)
      : coupon.value;
  const paise = Math.max(
    0,
    Math.min(full, coupon.maxDiscountPaise ?? full, subtotalPaise),
  );
  return { paise, couponId: coupon.id, error: null };
}
