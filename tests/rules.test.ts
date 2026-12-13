import { describe, expect, it } from "vitest";
import { getOrderDates, timeSlots } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import { getNextPage } from "@/lib/next-page";
import { getOrderSteps, getStatusLabel } from "@/lib/order-labels";
import { couponSchema, stockSchema, variantSchema } from "@/lib/validation/admin";
import { addToCartSchema, changeQuantitySchema } from "@/lib/validation/cart";
import { checkoutSchema } from "@/lib/validation/checkout";
import { contactSchema } from "@/lib/validation/contact";

describe("money", () => {
  it("shows rupees the Indian way", () => {
    expect(formatPaise(74900)).toBe("₹749");
    expect(formatPaise(14950)).toBe("₹149.50");
    expect(formatPaise(10000000)).toBe("₹1,00,000");
  });
});

describe("order dates", () => {
  it("starts tomorrow in India and has 14 days", () => {
    // 8 pm in London is already the next day in India.
    const dates = getOrderDates(new Date("2026-12-30T20:00:00Z"));
    expect(dates).toHaveLength(14);
    expect(dates[0]).toBe("2027-01-01");
  });
});

describe("login", () => {
  it("never sends people to another website", () => {
    expect(getNextPage("/checkout")).toBe("/checkout");
    expect(getNextPage("https://evil.example")).toBe("/account");
    expect(getNextPage("//evil.example")).toBe("/account");
    expect(getNextPage(undefined)).toBe("/account");
  });
});

describe("order steps", () => {
  it("uses different words for pickup", () => {
    expect(getOrderSteps("PICKUP")).toContain("READY_FOR_PICKUP");
    expect(getOrderSteps("DELIVERY")).not.toContain("READY_FOR_PICKUP");
    expect(getStatusLabel("DELIVERED", "PICKUP")).toBe("Picked up");
  });
});

describe("cart rules", () => {
  it.each([0, -5, 11, 1.5, "2", null, NaN])("blocks quantity %s", (quantity) => {
    const result = changeQuantitySchema.safeParse({ itemId: "a", quantity });
    expect(result.success).toBe(false);
  });

  it("ignores a fake price", () => {
    const result = addToCartSchema.parse({
      variantId: "a",
      customizationIds: [],
      quantity: 1,
      cakeMessage: " Hi ",
      instructions: "",
      pricePaise: 1,
    });
    expect(result).not.toHaveProperty("pricePaise");
    expect(result.cakeMessage).toBe("Hi");
    expect(result.instructions).toBeNull();
  });
});

describe("checkout rules", () => {
  const order = () => ({
    fulfilment: "DELIVERY",
    pinCode: "411001",
    couponCode: "welcome10",
    customerName: "Test Person",
    email: "test@example.com",
    phone: "9876543210",
    addressLine1: "1 Test Road",
    addressLine2: "",
    city: "Pune",
    state: "Maharashtra",
    date: getOrderDates()[0],
    timeSlot: timeSlots[0],
    notes: "",
    paymentMethod: "CASH_ON_DELIVERY",
    shownTotalPaise: 100,
  });

  it.each(["9876543210", "09876543210", "+91 98765 43210"])(
    "accepts phone %s",
    (phone) => {
      const result = checkoutSchema.parse({ ...order(), phone });
      expect(result.phone).toBe("9876543210");
      expect(result.couponCode).toBe("WELCOME10");
    },
  );

  it.each([
    ["phone", "12345"],
    ["phone", "5876543210"],
    ["pinCode", "011001"],
    ["pinCode", "4110"],
    ["email", "bad"],
    ["customerName", "  "],
    ["addressLine1", ""],
    ["date", "2020-01-01"],
    ["timeSlot", "midnight"],
    ["paymentMethod", "PAID"],
    ["shownTotalPaise", -1],
  ])("blocks wrong %s: %s", (key, value) => {
    const result = checkoutSchema.safeParse({ ...order(), [key]: value });
    expect(result.success).toBe(false);
  });

  it("needs no address for pickup", () => {
    const result = checkoutSchema.safeParse({
      ...order(),
      fulfilment: "PICKUP",
      addressLine1: "",
      pinCode: "",
    });
    expect(result.success).toBe(true);
  });
});

describe("owner rules", () => {
  it("saves prices in paise", () => {
    const variant = { label: "Box", eggType: "EGGLESS", price: "149.50" };
    expect(variantSchema.parse(variant).price).toBe(14950);
    for (const price of ["-5", "0", "abc", "1.999"]) {
      expect(variantSchema.safeParse({ ...variant, price }).success).toBe(false);
    }
  });

  it("checks stock changes", () => {
    expect(stockSchema.parse({ change: "+10" }).change).toBe(10);
    expect(stockSchema.parse({ change: "-2" }).change).toBe(-2);
    expect(stockSchema.safeParse({ change: "0" }).success).toBe(false);
  });

  it("checks coupons", () => {
    const coupon = {
      code: "save15",
      type: "PERCENT",
      value: "15",
      maxDiscount: "",
      minOrder: "",
      usageLimit: "",
      expires: "",
    };
    expect(couponSchema.parse(coupon).code).toBe("SAVE15");
    for (const value of ["0", "150", "12.5"]) {
      expect(couponSchema.safeParse({ ...coupon, value }).success).toBe(false);
    }
    expect(couponSchema.safeParse({ ...coupon, code: "A B" }).success).toBe(false);
  });
});

describe("contact rules", () => {
  it("cleans the email and blocks huge messages", () => {
    const message = {
      name: "Test",
      email: " Test@Example.com ",
      message: "Hello there, bakery",
      website: "",
      milliseconds: 5000,
    };
    expect(contactSchema.parse(message).email).toBe("test@example.com");
    const huge = { ...message, message: "x".repeat(1001) };
    expect(contactSchema.safeParse(huge).success).toBe(false);
  });
});
