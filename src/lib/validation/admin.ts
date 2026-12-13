import { z } from "zod";

const text = (name: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter: ${name}.`)
    .max(max, `Too long: ${name}.`);

const id = z.string().min(1).max(64);
const checkbox = z
  .string()
  .optional()
  .transform((value) => value === "on");

// Turns "149.50" rupees into 14950 paise.
const rupees = z
  .string()
  .trim()
  .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter a price such as 149 or 149.50.")
  .transform((value) => Math.round(Number(value) * 100));

const optional = <T extends z.ZodType<unknown, string>>(schema: T) =>
  z
    .string()
    .trim()
    .transform((value) => value || null)
    .pipe(schema.nullable());

const wholeNumber = z
  .string()
  .regex(/^\d{1,6}$/, "Enter a whole number.")
  .transform(Number);

export const productSchema = z.object({
  name: text("name", 80),
  categoryId: id,
  description: text("description", 500),
  ingredients: text("ingredients", 500),
  allergens: text("allergens", 300),
  isActive: checkbox,
  isFeatured: checkbox,
});

export const variantSchema = z.object({
  label: text("size", 40),
  eggType: z.enum(["EGG", "EGGLESS"]),
  price: rupees.refine((paise) => paise >= 100, "The price must be ₹1 or more."),
  isActive: checkbox,
});

export const stockSchema = z.object({
  change: z
    .string()
    .trim()
    .regex(/^[+-]?\d{1,4}$/, "Enter a number such as 10 or -2.")
    .transform(Number)
    .refine((change) => change !== 0, "Enter a number other than 0."),
});

export const customizationSchema = z.object({
  group: text("group", 40),
  label: text("choice", 60),
  extra: rupees,
  isActive: checkbox,
});

export const categorySchema = z.object({ name: text("name", 40) });

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{3,20}$/, "Use 3 to 20 letters or numbers."),
    type: z.enum(["PERCENT", "FIXED"]),
    value: rupees,
    maxDiscount: optional(rupees),
    minOrder: optional(rupees),
    usageLimit: optional(wholeNumber),
    expires: optional(z.iso.date("Choose a correct date.")),
  })
  .superRefine((data, context) => {
    // A percent was read like rupees, so 10 became 1000.
    const isPercentRight =
      data.value >= 100 && data.value <= 10_000 && data.value % 100 === 0;
    if (data.type === "PERCENT" ? !isPercentRight : data.value < 100) {
      context.addIssue({
        code: "custom",
        path: ["value"],
        message:
          data.type === "PERCENT"
            ? "A percent must be a whole number from 1 to 100."
            : "The discount must be ₹1 or more.",
      });
    }
  });

export const orderStatusSchema = z.enum([
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
]);

export { id as idSchema };
