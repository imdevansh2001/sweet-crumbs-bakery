import { AdminForm } from "@/components/admin/admin-form";
import { AdminInput, AdminSelect } from "@/components/admin/fields";
import { formatPaise } from "@/lib/money";
import { requireAdmin } from "@/server/admin";
import { addCoupon, switchCoupon } from "@/server/admin-actions";
import { db } from "@/server/db";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminCoupons() {
  await requireAdmin();
  const coupons = await db.coupon.findMany({
    orderBy: { code: "asc" },
    include: { _count: { select: { redemptions: true } } },
  });

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Coupons</h1>
      <ul className="flex flex-col gap-3">
        {coupons.map((coupon) => (
          <li
            key={coupon.id}
            className="flex flex-col gap-2 rounded-xl border border-beige bg-white p-4"
          >
            <p className="font-semibold">
              {coupon.code}:{" "}
              {coupon.type === "PERCENT"
                ? `${coupon.value}% off`
                : `${formatPaise(coupon.value)} off`}
            </p>
            <p>
              Smallest order: {formatPaise(coupon.minOrderPaise)}. Biggest
              discount:{" "}
              {coupon.maxDiscountPaise === null
                ? "no limit"
                : formatPaise(coupon.maxDiscountPaise)}
              .
            </p>
            <p>
              Used {coupon._count.redemptions} of{" "}
              {coupon.usageLimit ?? "unlimited"} times. Last day:{" "}
              {coupon.expiresAt ? dateFormat.format(coupon.expiresAt) : "none"}.
            </p>
            <AdminForm
              action={switchCoupon}
              button={coupon.isActive ? "Turn off" : "Turn on"}
            >
              <input type="hidden" name="id" value={coupon.id} />
              <input
                type="hidden"
                name="turnOn"
                value={coupon.isActive ? "no" : "yes"}
              />
            </AdminForm>
          </li>
        ))}
      </ul>

      <h2 className="font-display text-2xl font-bold">Add a coupon</h2>
      <AdminForm
        action={addCoupon}
        button="Add coupon"
        className="flex max-w-xl flex-col gap-5"
        clearAfter
      >
        <AdminInput label="Code" name="code" maxLength={20} required />
        <AdminSelect label="Type" name="type">
          <option value="PERCENT">Percent off</option>
          <option value="FIXED">Rupees off</option>
        </AdminSelect>
        <AdminInput label="Amount (percent or ₹)" name="value" inputMode="decimal" required />
        <AdminInput label="Biggest discount in ₹ (optional)" name="maxDiscount" inputMode="decimal" />
        <AdminInput label="Smallest order in ₹ (optional)" name="minOrder" inputMode="decimal" />
        <AdminInput label="Total uses allowed (optional)" name="usageLimit" inputMode="numeric" />
        <AdminInput label="Last day (optional)" name="expires" type="date" />
        <p>Each customer can use a coupon once.</p>
      </AdminForm>
    </>
  );
}
