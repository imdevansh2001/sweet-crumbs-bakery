import { describe, expect, it, vi } from "vitest";
import * as adminActions from "@/server/admin-actions";
import { placeOrder } from "@/server/checkout-actions";
import { cancelOrder } from "@/server/order-actions";
import { startPayment, verifyPayment } from "@/server/payment-actions";

// Nobody is logged in, and any use of the database fails the test.
vi.mock("@/server/auth", () => ({ getSession: async () => null }));
vi.mock("@/server/admin", () => ({ getAdmin: async () => null }));
vi.mock("@/server/db", () => ({
  db: new Proxy(
    {},
    {
      get() {
        throw new Error("The database was used without permission");
      },
    },
  ),
}));
vi.mock("@/server/cart", () => ({
  getCart: vi.fn(),
  getCartId: vi.fn(),
  readCart: vi.fn(),
}));
vi.mock("next/cache", () => ({ refresh: vi.fn(), updateTag: vi.fn() }));

describe("owner actions", () => {
  it.each(Object.entries(adminActions))("%s blocks other people", async (_name, action) => {
    const form = new FormData();
    form.set("id", "some-id");
    expect(await action(form)).toEqual({ ok: false, message: "Not allowed." });
  });
});

describe("customer actions", () => {
  it("blocks people who are not logged in", async () => {
    expect((await placeOrder({})).ok).toBe(false);
    expect((await cancelOrder("SC-TEST")).ok).toBe(false);
    expect((await startPayment("SC-TEST")).ok).toBe(false);
    const fake = { orderNumber: "SC-TEST", paymentId: "p", signature: "s" };
    expect((await verifyPayment(fake)).ok).toBe(false);
  });
});
