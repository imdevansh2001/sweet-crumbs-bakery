import { describe, expect, it } from "vitest";
import { getDelivery, getDiscount } from "@/server/checkout";

// A pretend database that gives one fixed answer.
type Client = Parameters<typeof getDelivery>[0];
const withCoupon = (coupon: object | null) =>
  ({ coupon: { findUnique: async () => coupon } }) as unknown as Client;
const withArea = (area: object | null) =>
  ({ deliveryPinCode: { findUnique: async () => area } }) as unknown as Client;

const coupon = {
  id: "c1",
  isActive: true,
  type: "PERCENT",
  value: 10,
  maxDiscountPaise: 15000,
  minOrderPaise: 30000,
  usageLimit: null,
  expiresAt: null,
  redemptions: [],
  _count: { redemptions: 0 },
};

const discount = (change: object, subtotal = 100000) =>
  getDiscount(withCoupon({ ...coupon, ...change }), "CODE", "u1", subtotal);

describe("coupons", () => {
  it("gives the right discount", async () => {
    expect((await discount({})).paise).toBe(10000);
    expect((await discount({}, 159900)).paise).toBe(15000);
    expect((await discount({ type: "FIXED", value: 5000 })).paise).toBe(5000);
  });

  it("never gives more than the order costs", async () => {
    const change = { type: "FIXED", value: 90000, maxDiscountPaise: null };
    expect((await discount(change, 40000)).paise).toBe(40000);
  });

  it.each([
    ["turned off", { isActive: false }],
    ["too old", { expiresAt: new Date("2020-01-01") }],
    ["already used", { redemptions: [{ id: "r1" }] }],
    ["used up", { usageLimit: 1, _count: { redemptions: 1 } }],
    ["too small an order", { minOrderPaise: 200000 }],
  ])("blocks a coupon: %s", async (_reason, change) => {
    const result = await discount(change);
    expect(result.error).toBeTruthy();
    expect(result.paise).toBe(0);
    expect(result.couponId).toBeNull();
  });

  it("blocks a coupon that doesn't exist", async () => {
    const result = await getDiscount(withCoupon(null), "FAKE", "u1", 100000);
    expect(result.error).toBeTruthy();
  });
});

describe("delivery", () => {
  const input = { fulfilment: "DELIVERY" as const, pinCode: "411001", couponCode: "" };

  it("uses the price of the area", async () => {
    const client = withArea({ isActive: true, chargePaise: 5000 });
    expect(await getDelivery(client, input)).toEqual({ paise: 5000, error: null });
  });

  it("blocks unknown and closed areas", async () => {
    expect((await getDelivery(withArea(null), input)).error).toBeTruthy();
    const closed = withArea({ isActive: false, chargePaise: 5000 });
    expect((await getDelivery(closed, input)).error).toBeTruthy();
  });

  it("makes pickup free", async () => {
    const result = await getDelivery(withArea(null), { ...input, fulfilment: "PICKUP" });
    expect(result).toEqual({ paise: 0, error: null });
  });
});
