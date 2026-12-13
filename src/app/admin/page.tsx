import { OrderList } from "@/components/admin/order-list";
import { formatPaise } from "@/lib/money";
import { requireAdmin } from "@/server/admin";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminHome() {
  await requireAdmin();
  const [orders, pending, completed, products, sales, recent] =
    await Promise.all([
      db.order.count(),
      db.order.count({ where: { status: "PENDING" } }),
      db.order.count({ where: { status: "DELIVERED" } }),
      db.product.count(),
      db.payment.aggregate({
        where: { status: "PAID", order: { status: { not: "CANCELLED" } } },
        _sum: { amountPaise: true },
      }),
      db.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

  const numbers = [
    ["All orders", orders],
    ["New orders", pending],
    ["Completed orders", completed],
    ["Products", products],
    ["Money received", formatPaise(sales._sum.amountPaise ?? 0)],
  ];

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Dashboard</h1>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {numbers.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-beige p-5">
            <dt>{label}</dt>
            <dd className="text-2xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="font-display text-2xl font-bold">Newest orders</h2>
      <OrderList orders={recent} />
    </>
  );
}
