import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/webhooks/razorpay/route";
import { markFailed, markPaid } from "@/server/orders";
import { isSignatureRight } from "@/server/razorpay";

vi.mock("@/server/orders", () => ({ markPaid: vi.fn(), markFailed: vi.fn() }));

const secret = "only-for-tests";
const sign = (text: string, key = secret) =>
  createHmac("sha256", key).update(text).digest("hex");

const payment = {
  id: "pay_1",
  order_id: "order_1",
  amount: 34200,
  currency: "INR",
  status: "captured",
};

function send(event: string, key = secret, entity: object = payment) {
  const body = JSON.stringify({ event, payload: { payment: { entity } } });
  return POST(
    new Request("http://localhost/api/webhooks/razorpay", {
      method: "POST",
      body,
      headers: { "x-razorpay-signature": sign(body, key) },
    }),
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("RAZORPAY_WEBHOOK_SECRET", secret);
});

describe("signatures", () => {
  it("accepts only the right one", () => {
    const right = sign("order_1|pay_1");
    expect(isSignatureRight("order_1|pay_1", right, secret)).toBe(true);
    expect(isSignatureRight("order_1|pay_2", right, secret)).toBe(false);
    expect(isSignatureRight("order_1|pay_1", right, "other")).toBe(false);
    expect(isSignatureRight("order_1|pay_1", "", secret)).toBe(false);
    expect(isSignatureRight("order_1|pay_1", "é".repeat(32), secret)).toBe(false);
  });
});

describe("messages from Razorpay", () => {
  it("marks a real payment as paid", async () => {
    expect((await send("payment.captured")).status).toBe(200);
    expect(markPaid).toHaveBeenCalledWith(payment);
  });

  it("blocks a fake message", async () => {
    expect((await send("payment.captured", "wrong")).status).toBe(401);
    expect(markPaid).not.toHaveBeenCalled();
  });

  it("marks a failed payment as failed", async () => {
    await send("payment.failed");
    expect(markFailed).toHaveBeenCalledWith("order_1");
    expect(markPaid).not.toHaveBeenCalled();
  });

  it("ignores other messages", async () => {
    expect((await send("refund.created")).status).toBe(200);
    expect((await send("payment.captured", secret, {})).status).toBe(200);
    expect(markPaid).not.toHaveBeenCalled();
  });

  it("asks Razorpay to try again after a problem", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(markPaid).mockRejectedValueOnce(new Error("test"));
    expect((await send("payment.captured")).status).toBe(500);
  });

  it("stays closed without a secret", async () => {
    vi.stubEnv("RAZORPAY_WEBHOOK_SECRET", "");
    expect((await send("payment.captured")).status).toBe(503);
  });
});
