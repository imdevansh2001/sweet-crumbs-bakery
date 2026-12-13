import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export function getRazorpayKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return keyId && keySecret ? { keyId, keySecret } : null;
}

export function isRazorpayReady() {
  return getRazorpayKeys() !== null;
}

async function callRazorpay(path: string, body?: object): Promise<unknown> {
  const keys = getRazorpayKeys();
  if (!keys) throw new Error("Razorpay keys are missing from .env");

  const login = Buffer.from(`${keys.keyId}:${keys.keySecret}`);
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${login.toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Razorpay answered ${response.status}`);
  return response.json();
}

export async function createRazorpayOrder(
  amountPaise: number,
  orderNumber: string,
) {
  const answer = await callRazorpay("/orders", {
    amount: amountPaise,
    currency: "INR",
    receipt: orderNumber,
  });
  return z.object({ id: z.string() }).parse(answer).id;
}

export const razorpayPaymentSchema = z.object({
  id: z.string(),
  order_id: z.string(),
  amount: z.number(),
  currency: z.string(),
  status: z.string(),
});

export async function getRazorpayPayment(paymentId: string) {
  const path = `/payments/${encodeURIComponent(paymentId)}`;
  return razorpayPaymentSchema.parse(await callRazorpay(path));
}

// Only someone who knows the secret can make a matching signature.
export function isSignatureRight(
  text: string,
  signature: string,
  secret: string,
) {
  const right = Buffer.from(
    createHmac("sha256", secret).update(text).digest("hex"),
  );
  const given = Buffer.from(signature);
  return right.length === given.length && timingSafeEqual(right, given);
}
