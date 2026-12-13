import { z } from "zod";
import { markFailed, markPaid } from "@/server/orders";
import { isSignatureRight, razorpayPaymentSchema } from "@/server/razorpay";

const eventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z.object({ entity: z.unknown() }).optional(),
  }),
});

// Razorpay calls this address even if the customer closes the page.
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response("Not set up", { status: 503 });

  // The signature covers the exact text, so read it before changing it.
  const text = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";
  if (!isSignatureRight(text, signature, secret)) {
    return new Response("Wrong signature", { status: 401 });
  }

  let event: z.infer<typeof eventSchema>;
  try {
    event = eventSchema.parse(JSON.parse(text));
  } catch {
    return new Response("Wrong message", { status: 400 });
  }

  const payment = razorpayPaymentSchema.safeParse(
    event.payload.payment?.entity,
  );
  if (!payment.success) return new Response("Ignored");

  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      await markPaid(payment.data);
    } else if (event.event === "payment.failed") {
      await markFailed(payment.data.order_id);
    }
  } catch (error) {
    // Razorpay tries again after an error answer.
    console.error("Webhook failed", error);
    return new Response("Try again", { status: 500 });
  }
  return new Response("OK");
}
