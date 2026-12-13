"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { getOrderSteps } from "@/lib/order-labels";
import {
  categorySchema,
  couponSchema,
  customizationSchema,
  idSchema,
  orderStatusSchema,
  productSchema,
  stockSchema,
  variantSchema,
} from "@/lib/validation/admin";
import { getAdmin } from "@/server/admin";
import { db } from "@/server/db";
import { cancelByOwner } from "@/server/orders";

export type AdminResult = { ok: boolean; message: string; newId?: string };

// For problems the owner can fix. The message is shown on the page.
class AdminError extends Error {}

const saved: AdminResult = { ok: true, message: "Saved." };

// Every action runs inside this, so none can forget to check the owner.
async function asAdmin(work: () => Promise<AdminResult>): Promise<AdminResult> {
  try {
    if (!(await getAdmin())) return { ok: false, message: "Not allowed." };
    const result = await work();
    updateTag("products");
    refresh();
    return result;
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, message: error.message };
    const code = (error as { code?: string }).code;
    if (code === "P2002") return { ok: false, message: "This already exists." };
    console.error("Admin action failed", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}

function read<T extends z.ZodType>(schema: T, form: FormData): z.output<T> {
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) throw new AdminError(parsed.error.issues[0].message);
  return parsed.data;
}

function readId(form: FormData, key = "id") {
  const parsed = idSchema.safeParse(form.get(key));
  if (!parsed.success) throw new AdminError("This item was not found.");
  return parsed.data;
}

function makeSlug(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) throw new AdminError("Use English letters or numbers in the name.");
  return slug;
}

export async function saveProduct(form: FormData) {
  return asAdmin(async () => {
    const data = read(productSchema, form);
    if (form.get("id")) {
      // The web address stays the same when the name changes.
      await db.product.update({ where: { id: readId(form) }, data });
      return saved;
    }
    const product = await db.product.create({
      data: { ...data, slug: makeSlug(data.name) },
    });
    return { ok: true, message: "Product added.", newId: product.id };
  });
}

export async function deleteProduct(form: FormData) {
  return asAdmin(async () => {
    const id = readId(form);
    const used = await db.orderItem.count({
      where: { variant: { productId: id } },
    });
    if (used > 0) {
      throw new AdminError("Customers ordered this. Hide it instead.");
    }
    await db.product.deleteMany({ where: { id } });
    return { ok: true, message: "Deleted.", newId: "deleted" };
  });
}

export async function saveVariant(form: FormData) {
  return asAdmin(async () => {
    const { price, ...rest } = read(variantSchema, form);
    const data = { ...rest, pricePaise: price };
    if (form.get("id")) {
      await db.productVariant.update({ where: { id: readId(form) }, data });
    } else {
      await db.productVariant.create({
        data: { ...data, productId: readId(form, "productId") },
      });
    }
    return saved;
  });
}

// Adds or removes stock, so a sale at the same moment is not lost.
export async function changeStock(form: FormData) {
  return asAdmin(async () => {
    const id = readId(form);
    const { change } = read(stockSchema, form);
    await db.$transaction(async (tx) => {
      const changed = await tx.productVariant.updateMany({
        where: { id, stock: { gte: Math.max(0, -change) } },
        data: { stock: { increment: change } },
      });
      if (changed.count === 0) throw new AdminError("There is not that much stock.");
      await tx.inventoryRecord.create({
        data: {
          variantId: id,
          change,
          reason: change > 0 ? "RESTOCK" : "ADJUSTMENT",
        },
      });
    });
    return { ok: true, message: "Stock changed." };
  });
}

export async function saveCustomization(form: FormData) {
  return asAdmin(async () => {
    const { extra, ...rest } = read(customizationSchema, form);
    const data = { ...rest, extraPaise: extra };
    if (form.get("id")) {
      await db.productCustomization.update({
        where: { id: readId(form) },
        data,
      });
    } else {
      await db.productCustomization.create({
        data: { ...data, productId: readId(form, "productId") },
      });
    }
    return saved;
  });
}

export async function saveCategory(form: FormData) {
  return asAdmin(async () => {
    const { name } = read(categorySchema, form);
    if (form.get("id")) {
      await db.category.update({ where: { id: readId(form) }, data: { name } });
    } else {
      const sortOrder = await db.category.count();
      await db.category.create({
        data: { name, slug: makeSlug(name), sortOrder },
      });
    }
    return saved;
  });
}

export async function deleteCategory(form: FormData) {
  return asAdmin(async () => {
    const id = readId(form);
    if ((await db.product.count({ where: { categoryId: id } })) > 0) {
      throw new AdminError("Move its products first.");
    }
    await db.category.deleteMany({ where: { id } });
    return { ok: true, message: "Deleted." };
  });
}

export async function addCoupon(form: FormData) {
  return asAdmin(async () => {
    const data = read(couponSchema, form);
    await db.coupon.create({
      data: {
        code: data.code,
        type: data.type,
        value: data.type === "PERCENT" ? data.value / 100 : data.value,
        maxDiscountPaise: data.maxDiscount,
        minOrderPaise: data.minOrder ?? 0,
        usageLimit: data.usageLimit,
        // Works until the end of that day in India.
        expiresAt: data.expires
          ? new Date(`${data.expires}T23:59:59.999+05:30`)
          : null,
      },
    });
    return { ok: true, message: "Coupon added." };
  });
}

export async function switchCoupon(form: FormData) {
  return asAdmin(async () => {
    await db.coupon.update({
      where: { id: readId(form) },
      data: { isActive: form.get("turnOn") === "yes" },
    });
    return saved;
  });
}

export async function deleteMessage(form: FormData) {
  return asAdmin(async () => {
    await db.contactMessage.deleteMany({ where: { id: readId(form) } });
    return { ok: true, message: "Deleted." };
  });
}

export async function changeOrderStatus(form: FormData) {
  return asAdmin(async () => {
    const id = readId(form);
    const next = orderStatusSchema.safeParse(form.get("status"));
    if (!next.success) throw new AdminError("This step is not allowed.");

    if (next.data === "CANCELLED") {
      if (!(await cancelByOwner(id))) {
        throw new AdminError("This order can’t be cancelled now.");
      }
      return { ok: true, message: "Order cancelled." };
    }

    const order = await db.order.findUnique({
      where: { id },
      include: { payments: true },
    });
    if (!order) throw new AdminError("This order was not found.");
    const steps = getOrderSteps(order.fulfilment);
    if (steps[steps.indexOf(order.status) + 1] !== next.data || order.status === "CANCELLED") {
      throw new AdminError("This step is not allowed.");
    }
    const isUnpaidOnline =
      order.payments.some((payment) => payment.method === "RAZORPAY") &&
      !order.payments.some((payment) => payment.status === "PAID");
    if (isUnpaidOnline) throw new AdminError("This online order isn’t paid yet.");

    const changed = await db.order.updateMany({
      where: { id, status: order.status },
      data: { status: next.data },
    });
    if (changed.count === 0) throw new AdminError("The order just changed. Look again.");
    return { ok: true, message: "Status changed." };
  });
}

export async function markCashPaid(form: FormData) {
  return asAdmin(async () => {
    const changed = await db.payment.updateMany({
      where: {
        id: readId(form),
        method: "CASH_ON_DELIVERY",
        status: "PENDING",
        order: { status: { not: "CANCELLED" } },
      },
      data: { status: "PAID" },
    });
    if (changed.count === 0) throw new AdminError("This can’t be marked as paid.");
    return saved;
  });
}

// Only records it. The owner returns the money first.
export async function markRefunded(form: FormData) {
  return asAdmin(async () => {
    const changed = await db.payment.updateMany({
      where: {
        id: readId(form),
        status: "PAID",
        order: { status: "CANCELLED" },
      },
      data: { status: "REFUNDED" },
    });
    if (changed.count === 0) throw new AdminError("This can’t be marked as refunded.");
    return saved;
  });
}
