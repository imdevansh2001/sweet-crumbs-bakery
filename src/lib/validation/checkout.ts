import { z } from "zod";
import { getOrderDates, timeSlots } from "@/lib/checkout-options";

const optionalText = (max: number) => z.string().trim().max(max);
const requiredText = (max: number, message: string) =>
  z.string().trim().min(1, message).max(max, "This is too long.");

export const pinCodePattern = /^[1-9]\d{5}$/;

export const quoteSchema = z.object({
  fulfilment: z.enum(["DELIVERY", "PICKUP"]),
  pinCode: optionalText(10),
  couponCode: optionalText(30).transform((code) => code.toUpperCase()),
});

export const checkoutSchema = quoteSchema
  .extend({
    customerName: requiredText(80, "Enter your name."),
    email: z.email("Enter a correct email address.").max(254),
    // Accepts 9876543210, 09876543210 and +91 98765 43210.
    phone: z
      .string()
      .max(20)
      .transform((text) =>
        text.replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, ""),
      )
      .pipe(
        z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number."),
      ),
    addressLine1: optionalText(120),
    addressLine2: optionalText(120),
    city: optionalText(60),
    state: optionalText(60),
    date: z.string().refine((date) => getOrderDates().includes(date), {
      message: "Choose a date from the list.",
    }),
    timeSlot: z.string().refine((slot) => timeSlots.includes(slot), {
      message: "Choose a time from the list.",
    }),
    notes: optionalText(300),
    paymentMethod: z.enum(["CASH_ON_DELIVERY", "RAZORPAY"]),
    // Only used to notice a change. It never sets the price.
    shownTotalPaise: z.number().int().nonnegative(),
  })
  .superRefine((data, context) => {
    if (data.fulfilment === "PICKUP") return;
    const check = (path: string, isValid: boolean, message: string) => {
      if (!isValid) context.addIssue({ code: "custom", path: [path], message });
    };
    check("addressLine1", data.addressLine1 !== "", "Enter your address.");
    check("city", data.city !== "", "Enter your city.");
    check("state", data.state !== "", "Enter your state.");
    check(
      "pinCode",
      pinCodePattern.test(data.pinCode),
      "Enter a 6-digit PIN code.",
    );
  });
